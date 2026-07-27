const express = require('express');
const router = express.Router();
const validationController = require('./validationController');
const { authenticate, authorize } = require('../../../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Get tasks available for validation
router.get(
  '/tasks',
  authorize('ADMIN', 'VILLAGE_LEADER', 'COMMUNE_STAFF'),
  validationController.getTasksForValidation
);

// Run validation on a task
router.post(
  '/',
  authorize('ADMIN', 'VILLAGE_LEADER', 'COMMUNE_STAFF'),
  validationController.validateTask
);

// Get validation result by ID
router.get(
  '/:id',
  authorize('ADMIN', 'VILLAGE_LEADER', 'COMMUNE_STAFF'),
  validationController.getValidationResult
);

module.exports = router;
