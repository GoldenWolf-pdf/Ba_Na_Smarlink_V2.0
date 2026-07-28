const express = require('express');
const router = express.Router();
const reportController = require('./reportController');
const { authenticate, authorize } = require('../../middleware/auth');

const multer = require('multer');
const path = require('path');

// Multer config for attachments
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExts = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.xls', '.xlsx'];
  if (allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Loại file không được hỗ trợ.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Protect all routes
router.use(authenticate);

// List available report tasks for Hamlet/Village
router.get('/tasks', authorize('ADMIN', 'COMMUNE_OFFICER', 'HAMLET_OFFICER'), reportController.getTasks);

// Get or Create Draft Submission
router.get('/submissions/:taskId', authorize('HAMLET_OFFICER'), reportController.getSubmission);

// Save Draft or Submit
router.put('/submissions/:taskId', authorize('HAMLET_OFFICER'), reportController.saveSubmission);

// Upload Attachment
router.post('/submissions/:taskId/attachments', authorize('HAMLET_OFFICER'), upload.single('file'), reportController.uploadAttachment);

// Delete Attachment
router.delete('/submissions/:taskId/attachments/:attachmentId', authorize('HAMLET_OFFICER'), reportController.deleteAttachment);

module.exports = router;
