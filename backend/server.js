require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const rag = require('./module/AI/chatbot/rag');
const store = require('./module/AI/chatbot/store');
const authRoutes = require('./module/authentication/authRoutes');
const reportTaskRoutes = require('./module/reportTask/reportTaskRoutes');
const reportRoutes = require('./module/reportssubmission/reportRoutes');
const notificationRoutes = require('./module/notification/notificationRoutes');
const chatRoutes = require('./module/AI/chat/chatRoutes');
const validationRoutes = require('./module/AI/validation/validationRoutes');
const summaryRoutes = require('./module/AI/summary/summaryRoutes');
const dataRepositoryRoutes = require('./module/dataRepository/dataRepositoryRoutes');
const storageService = require('./services/storage.service');
const app = express();
const PORT = process.env.PORT || 3000;

// Create store folder if it doesn't exist
if (!fs.existsSync('store')) {
  fs.mkdirSync('store', { recursive: true });
}

// Configure multer for memory uploads
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === '.xlsx' || ext === '.xls' || ext === '.pdf') {
    cb(null, true);
  } else {
    cb(new Error('Chỉ chấp nhận file Excel (.xlsx, .xls) hoặc PDF (.pdf).'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Serve frontend build (production)
const frontendDistPath = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
}

// Health check API
app.get('/api/health', (req, res) => {
  res.json({ message: 'Ba Na SmartLink API is running', timestamp: new Date().toISOString() });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// User routes
app.use('/api/users', require('./module/user/userRoutes'));

// Activity Log routes
app.use('/api/activity-logs', require('./module/activityLog/activityLogRoutes'));

// Report Task routes
app.use('/api/report-tasks', reportTaskRoutes);

// Reports routes
app.use('/api/reports', reportRoutes);

// Dashboard routes
app.use('/api/dashboard', require('./module/dashboard/dashboardRoutes'));

// Progress routes
app.use('/api/progress', require('./module/progress/progressRoutes'));

// Notification routes
app.use('/api/notifications', notificationRoutes);

// AI Chat routes
app.use('/api/ai/chat', chatRoutes);

// AI Validation routes
app.use('/api/ai/validation', validationRoutes);

// AI Summary routes
app.use('/api/ai/summary', summaryRoutes);

// Data Repository routes
app.use('/api/data-repository', dataRepositoryRoutes);

// Serve local marked.js from node_modules
app.get('/js/marked.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'node_modules', 'marked', 'lib', 'marked.umd.js'));
});

// 1. Ingest Endpoint (Excel/PDF Upload -> Parse -> Chunk -> Embed -> Save)
app.post('/api/ingest', (req, res) => {
  upload.single('file')(req, res, async function (err) {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ error: `Lỗi tải file: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: "Không tìm thấy file. Vui lòng chọn một file Excel hoặc PDF." });
    }

    try {
      const uploadResult = await storageService.uploadFile({
        buffer: req.file.buffer,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size
      }, 'temp');

      const result = await rag.ingestFile(uploadResult.storageKey, req.file.originalname);
      return res.json(result);
    } catch (ingestErr) {
      console.error("Lỗi ingest:", ingestErr);
      return res.status(500).json({ error: ingestErr.message });
    }
  });
});

// 2. Query / Ask Endpoint
app.post('/api/ask', async (req, res) => {
  const { question } = req.body;
  if (!question || typeof question !== 'string' || question.trim() === '') {
    return res.status(400).json({ error: "Vui lòng cung cấp câu hỏi hợp lệ trong trường 'question'." });
  }

  try {
    const result = await rag.askQuestion(question);
    return res.json(result);
  } catch (err) {
    console.error("Lỗi khi hỏi Gemini:", err);
    return res.status(500).json({ error: `Lỗi hệ thống: ${err.message}` });
  }
});

// 3. List Ingested Files
app.get('/api/files', (req, res) => {
  try {
    const storeData = store.loadStore();
    const filesMap = {};

    storeData.forEach(item => {
      const fileName = item.source && item.source.file;
      if (fileName) {
        filesMap[fileName] = (filesMap[fileName] || 0) + 1;
      }
    });

    const fileList = Object.keys(filesMap).map(name => ({
      name: name,
      chunks: filesMap[name]
    }));

    return res.json(fileList);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// 4. View Chunks (filtered by file query param if present)
app.get('/api/chunks', (req, res) => {
  try {
    const storeData = store.loadStore();
    const fileFilter = req.query.file;

    let filteredStore = storeData;
    if (fileFilter) {
      filteredStore = storeData.filter(item => item.source && item.source.file === fileFilter);
    }

    // Exclude embedding arrays to keep the response lightweight
    const chunks = filteredStore.map(item => ({
      text: item.text,
      source: item.source
    }));

    return res.json(chunks);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// 5. Reset Store
app.post('/api/reset', (req, res) => {
  try {
    store.resetStore();

    // Clean uploads directory
    if (fs.existsSync('uploads')) {
      const files = fs.readdirSync('uploads');
      for (const file of files) {
        try {
          fs.unlinkSync(path.join('uploads', file));
        } catch (e) { }
      }
    }

    return res.json({ message: "Đã xoá toàn bộ dữ liệu trong vector store thành công." });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// SPA Catch-all: serve frontend index.html for non-API routes
if (fs.existsSync(frontendDistPath)) {
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// Start server
const server = app.listen(PORT, () => {
  console.log(`Ba Na SmartLink API server đang chạy tại: http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n[LỖI SỬ DỤNG PORT]: Cổng ${PORT} hiện đang bị chiếm bởi một tiến trình Node/hệ thống khác.`);
    console.error(`-> Để giải quyết: Bạn hãy tắt tiến trình cũ (dùng Get-Process/taskkill) hoặc đổi PORT trong file backend/.env\n`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});
