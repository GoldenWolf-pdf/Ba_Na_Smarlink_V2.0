const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const crypto = require('crypto');

// Initialize S3 Client using Cloudflare R2 configurations from environment variables
const s3Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || process.env.R2_ACCESS_KEY,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || process.env.R2_SECRET_KEY,
  },
});

const BUCKET_NAME = process.env.R2_BUCKET;

/**
 * Validates the file extension and MIME type.
 * Allowed types: PDF, DOCX, DOC, XLSX, XLS, CSV, PNG, JPG, JPEG
 */
const validateFile = (file) => {
  const allowedMimes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
    'text/csv',
    'image/png',
    'image/jpeg',
    'image/jpg',
    'application/json' // for form_data.json
  ];
  
  // We allow JSON specifically for our internal report form submissions
  if (file.mimetype && !allowedMimes.includes(file.mimetype)) {
    throw new Error('Loại file không hợp lệ. Chỉ chấp nhận PDF, DOC, DOCX, XLS, XLSX, CSV, PNG, JPG, JPEG.');
  }

  // File size limit: 20MB
  const MAX_SIZE = 20 * 1024 * 1024;
  if (file.size && file.size > MAX_SIZE) {
    throw new Error('Dung lượng file vượt quá giới hạn 20MB.');
  }
};

/**
 * Generates a consistent storage key to avoid collisions.
 * Validates against allowed R2 storage conventions.
 */
const generateStorageKey = (prefix, originalName) => {
  const allowedRoots = ['reports', 'templates', 'exports', 'avatars', 'ai', 'temp', 'repository', 'data'];
  const root = prefix.split('/')[0];
  if (!allowedRoots.includes(root)) {
    throw new Error(`Thư mục '${root}' không được phép. Chỉ chấp nhận: ${allowedRoots.join(', ')}`);
  }

  const timestamp = Date.now();
  const randomStr = Math.round(Math.random() * 1e9).toString(36);
  // Sanitize the filename to prevent spaces or weird characters
  const sanitizedName = originalName.replace(/[^a-zA-Z0-9.\-_]/g, '_');
  return `${prefix}/${timestamp}-${randomStr}-${sanitizedName}`;
};

/**
 * Calculate SHA-256 checksum from a buffer.
 */
const calculateChecksum = (buffer) => {
  return crypto.createHash('sha256').update(buffer).digest('hex');
};

/**
 * Uploads a file buffer to Cloudflare R2.
 * @param {Object} file - Should contain { buffer, originalname, mimetype, size }
 * @param {String} prefix - e.g., 'reports/2026/task-001'
 * @param {Number} retries - Number of retry attempts on failure
 */
const uploadFile = async (file, prefix = 'uploads', retries = 3) => {
  validateFile(file);

  const storageKey = generateStorageKey(prefix, file.originalname);
  const checksum = calculateChecksum(file.buffer);

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: storageKey,
    Body: file.buffer,
    ContentType: file.mimetype,
  });

  console.log(`Bắt đầu upload file: ${file.originalname} (${file.size} bytes) tới ${storageKey}`);
  const startTime = Date.now();

  let attempt = 0;
  while (attempt < retries) {
    try {
      await s3Client.send(command);
      console.log(`Upload thành công: ${storageKey} (Thời gian: ${Date.now() - startTime}ms)`);
      return {
        storageKey,
        checksum,
        fileName: file.originalname,
        mimeType: file.mimetype,
        fileSize: file.size,
      };
    } catch (error) {
      attempt++;
      console.error(`Upload thất bại lần ${attempt}: ${storageKey} - Lỗi: ${error.message}`);
      if (attempt >= retries) {
        throw new Error(`Upload thất bại sau ${retries} lần thử: ${error.message}`);
      }
      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }
};

/**
 * Helper to convert a readable stream (from R2 GetObject) to a Buffer.
 */
const streamToBuffer = async (stream) => {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on('data', (chunk) => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
  });
};

/**
 * Downloads a file as a Buffer from R2.
 */
const getFileBuffer = async (storageKey) => {
  console.log(`Bắt đầu download file: ${storageKey}`);
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: storageKey,
  });

  try {
    const response = await s3Client.send(command);
    return await streamToBuffer(response.Body);
  } catch (error) {
    console.error(`Download thất bại: ${storageKey} - Lỗi: ${error.message}`);
    throw new Error(`Không thể lấy file từ R2: ${error.message}`);
  }
};

/**
 * Downloads a file. For now, it delegates to getFileBuffer.
 * In the future, this could be extended to return a stream or presigned URL.
 */
const downloadFile = async (storageKey) => {
  return await getFileBuffer(storageKey);
};

/**
 * Deletes a file from R2.
 */
const deleteFile = async (storageKey) => {
  console.log(`Bắt đầu xóa file: ${storageKey}`);
  const command = new DeleteObjectCommand({
    Bucket: BUCKET_NAME,
    Key: storageKey,
  });

  try {
    await s3Client.send(command);
    console.log(`Xóa thành công: ${storageKey}`);
  } catch (error) {
    console.error(`Xóa thất bại: ${storageKey} - Lỗi: ${error.message}`);
    throw new Error(`Không thể xóa file trên R2: ${error.message}`);
  }
};

/**
 * Checks if a file exists on R2.
 */
const fileExists = async (storageKey) => {
  const command = new HeadObjectCommand({
    Bucket: BUCKET_NAME,
    Key: storageKey,
  });

  try {
    await s3Client.send(command);
    return true;
  } catch (error) {
    if (error.name === 'NotFound') {
      return false;
    }
    throw error;
  }
};

module.exports = {
  uploadFile,
  downloadFile,
  deleteFile,
  getFileBuffer,
  fileExists,
  generateStorageKey,
  calculateChecksum
};
