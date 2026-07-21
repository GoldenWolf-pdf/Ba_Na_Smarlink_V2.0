require('dotenv').config();
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const rag = require('./src/rag');
const store = require('./src/store');

const app = express();
const PORT = process.env.PORT || 3000;

// Create uploads and store folders if they don't exist
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads', { recursive: true });
}
if (!fs.existsSync('store')) {
  fs.mkdirSync('store', { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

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
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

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
      const result = await rag.ingestFile(req.file.path, req.file.originalname);
      
      // Clean up uploaded temp file since data is embedded and stored
      try {
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } catch (cleanupErr) {
        console.warn("Lỗi khi xóa file tạm:", cleanupErr.message);
      }

      return res.json(result);
    } catch (ingestErr) {
      // Clean up file if parsing failed
      try {
        if (req.file && fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } catch (cleanupErr) {}
      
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
        } catch (e) {}
      }
    }

    return res.json({ message: "Đã xoá toàn bộ dữ liệu trong vector store thành công." });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server RAG Chatbot đang chạy tại: http://localhost:${PORT}`);
});
