const prisma = require('../../config/prisma');
const storageService = require('../../services/storage.service');

const getFolders = async (user, parentId = null) => {
  const where = { deletedAt: null };
  if (parentId) where.parentId = parentId;
  else where.parentId = null; // root level

  // Authorization filter
  if (user.role.code === 'HAMLET_OFFICER' && user.hamletId) {
    where.hamletId = user.hamletId;
  } else if (user.role.code === 'COMMUNE_OFFICER' || user.role.code === 'COMMUNE_STAFF') {
    if (user.villageId) where.villageId = user.villageId;
  }

  const folders = await prisma.folder.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { attachments: { where: { deletedAt: null } } }
      }
    }
  });

  return folders.map(f => ({
    id: f.id,
    name: f.name,
    count: f._count.attachments,
    createdAt: f.createdAt
  }));
};

const createFolder = async (user, data) => {
  const { name, parentId } = data;
  if (!name) throw new Error("Tên thư mục không được để trống");

  let hamletId = user.hamletId;
  let villageId = user.villageId;

  const folder = await prisma.folder.create({
    data: {
      name,
      parentId: parentId || null,
      villageId,
      hamletId,
      createdBy: user.id
    }
  });

  return folder;
};

const getFiles = async (user, folderId = null, search = '') => {
  const where = { deletedAt: null };
  if (folderId) where.folderId = folderId;

  // Real-time search using contains (case-insensitive in Postgres natively or via prisma mode)
  if (search && search.trim() !== '') {
    where.fileName = {
      contains: search.trim(),
      mode: 'insensitive'
    };
  }

  // Authorization filter
  if (user.role.code === 'HAMLET_OFFICER' && user.hamletId) {
    // Thôn chỉ xem file của thôn mình
    where.OR = [
      { reportSubmission: { hamletId: user.hamletId } },
      { folder: { hamletId: user.hamletId } },
      { reportTask: { assignedHamlets: { some: { id: user.hamletId } } } }
    ];
  } else if (user.role.code === 'COMMUNE_OFFICER' || user.role.code === 'COMMUNE_STAFF') {
    if (user.villageId) {
      where.OR = [
        { reportSubmission: { hamlet: { villageId: user.villageId } } },
        { reportTask: { villageId: user.villageId } },
        { folder: { villageId: user.villageId } },
        { folderId: null }
      ];
    }
  }

  const files = await prisma.attachment.findMany({
    where,
    orderBy: { uploadedAt: 'desc' },
    include: {
      reportSubmission: { include: { hamlet: true } }
    }
  });

  return files.map(f => ({
    id: f.id,
    name: f.fileName,
    size: (f.fileSize / (1024 * 1024)).toFixed(2) + ' MB',
    date: f.uploadedAt.toLocaleDateString('vi-VN'),
    tag: f.mimeType.includes('pdf') ? 'Tài liệu' : 'Báo cáo',
    type: f.mimeType.includes('pdf') ? 'pdf' : 'excel',
    village: f.reportSubmission?.hamlet?.name || 'Toàn xã',
    url: `/api/data-repository/download/${f.id}`
  }));
};

const uploadFile = async (user, file, folderId = null) => {
  // Upload to R2
  const prefix = `repository/${new Date().getFullYear()}/${user.id}`;
  const uploadResult = await storageService.uploadFile(file, prefix);

  // Determine relations
  const attachment = await prisma.attachment.create({
    data: {
      fileName: uploadResult.fileName,
      storageKey: uploadResult.storageKey,
      mimeType: uploadResult.mimeType,
      fileSize: uploadResult.fileSize,
      checksum: uploadResult.checksum,
      folderId: folderId || null
    }
  });

  return attachment;
};

const downloadFile = async (user, fileId) => {
  const attachment = await prisma.attachment.findUnique({
    where: { id: fileId },
    include: {
      reportSubmission: { include: { hamlet: true } },
      folder: true,
      reportTask: { include: { assignedHamlets: true } }
    }
  });

  if (!attachment || attachment.deletedAt) {
    throw new Error('File không tồn tại');
  }

  // Permission check
  if (user.role.code === 'HAMLET_OFFICER') {
    const isHamletSubmission = attachment.reportSubmission?.hamletId === user.hamletId;
    const isHamletFolder = attachment.folder?.hamletId === user.hamletId;
    const isAssignedTask = attachment.reportTask?.assignedHamlets.some(h => h.id === user.hamletId);
    
    if (!isHamletSubmission && !isHamletFolder && !isAssignedTask) {
      throw new Error('Không có quyền tải file này');
    }
  } else if (user.role.code === 'COMMUNE_OFFICER' || user.role.code === 'COMMUNE_STAFF') {
    if (user.villageId) {
      const isVillageSubmission = attachment.reportSubmission?.hamlet?.villageId === user.villageId;
      const isVillageFolder = attachment.folder?.villageId === user.villageId;
      const isVillageTask = attachment.reportTask?.villageId === user.villageId;
      const isGlobalFolder = !attachment.folderId;
      
      if (!isVillageSubmission && !isVillageFolder && !isVillageTask && !isGlobalFolder) {
        throw new Error('Không có quyền tải file này');
      }
    }
  }

  const buffer = await storageService.getFileBuffer(attachment.storageKey);
  return { buffer, fileName: attachment.fileName, mimeType: attachment.mimeType };
};

module.exports = {
  getFolders,
  createFolder,
  getFiles,
  uploadFile,
  downloadFile
};
