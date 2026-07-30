const express = require('express');
const router = express.Router();
const chatController = require('./chatController');
const { authenticate } = require('../../../middleware/auth');

router.post('/message', authenticate, chatController.sendMessage);
router.post('/ingest', authenticate, chatController.ingestContext);

const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
router.post('/upload-context', authenticate, upload.single('file'), chatController.uploadContext);

module.exports = router; 
