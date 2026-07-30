const express = require('express');
const router = express.Router();
const validationController = require('./validationController');
const { authenticate, authorize } = require('../../../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Get tasks available for validation
router.get(
  '/tasks',
  authorize('ADMIN', 'COMMUNE_OFFICER'),
  validationController.getTasksForValidation
);

const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

// Validate standalone file
router.post(
  '/file',
  authorize('ADMIN', 'COMMUNE_OFFICER'),
  upload.single('file'),
  validationController.validateFile
);

// Run validation on a task
router.post(
  '/',
  authorize('ADMIN', 'COMMUNE_OFFICER'),
  validationController.validateTask
);

// Get validation result by ID
router.get(
  '/:id',
  authorize('ADMIN', 'COMMUNE_OFFICER'),
  validationController.getValidationResult
);

module.exports = router;
