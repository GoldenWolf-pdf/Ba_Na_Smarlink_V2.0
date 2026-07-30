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
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF', 'HAMLET_OFFICER'), 
  reportTaskController.getAllTasks
);

router.get(
  '/hamlets',
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF', 'HAMLET_OFFICER'),
  reportTaskController.getHamlets
);


router.get(
  '/:id', 
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF', 'HAMLET_OFFICER'), 
  reportTaskController.getTaskById
);

router.get(
  '/:id/workspace',
  authorize('ADMIN', 'COMMUNE_OFFICER'),
  reportTaskController.getWorkspace
);

router.post(
  '/:id/submissions/:submissionId/review',
  authorize('ADMIN', 'COMMUNE_OFFICER'),
  reportTaskController.reviewSubmission
);

// Manage routes (Create, Update, Delete)
router.post(
  '/', 
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF'), 
  reportTaskController.createTask
);

router.put(
  '/:id', 
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF'), 
  reportTaskController.updateTask
);

router.delete(
  '/:id', 
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF'), 
  reportTaskController.deleteTask
);

// Attachment routes
router.post(
  '/:id/attachments',
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF'),
  upload.single('file'),
  reportTaskController.uploadAttachment
);

router.delete(
  '/:id/attachments/:attachmentId',
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF'),
  reportTaskController.deleteAttachment
);


module.exports = router;
