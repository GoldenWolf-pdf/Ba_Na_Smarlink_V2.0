const express = require('express');
const router = express.Router();
const reportTaskController = require('./reportTaskController');
const { authenticate, authorize } = require('../../middleware/auth');
const multer = require('multer');
const path = require('path');
const storage = multer.memoryStorage();
const upload = multer({ storage });


// Apply authentication middleware to all routes
router.use(authenticate);

// View routes
router.get(
  '/', 
  authorize('ADMIN', 'VILLAGE_LEADER', 'HAMLET_LEADER', 'VIEWER'), 
  reportTaskController.getAllTasks
);

router.get(
  '/hamlets',
  authorize('ADMIN', 'VILLAGE_LEADER', 'HAMLET_LEADER'),
  reportTaskController.getHamlets
);


router.get(
  '/:id', 
  authorize('ADMIN', 'VILLAGE_LEADER', 'HAMLET_LEADER', 'VIEWER'), 
  reportTaskController.getTaskById
);

// Manage routes (Create, Update, Delete)
router.post(
  '/', 
  authorize('ADMIN', 'VILLAGE_LEADER'), 
  reportTaskController.createTask
);

router.put(
  '/:id', 
  authorize('ADMIN', 'VILLAGE_LEADER'), 
  reportTaskController.updateTask
);

router.delete(
  '/:id', 
  authorize('ADMIN', 'VILLAGE_LEADER'), 
  reportTaskController.deleteTask
);

// Attachment routes
router.post(
  '/:id/attachments',
  authorize('ADMIN', 'VILLAGE_LEADER'),
  upload.single('file'),
  reportTaskController.uploadAttachment
);

router.delete(
  '/:id/attachments/:attachmentId',
  authorize('ADMIN', 'VILLAGE_LEADER'),
  reportTaskController.deleteAttachment
);


module.exports = router;
