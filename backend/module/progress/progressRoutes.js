const express = require('express');
const router = express.Router();
const progressController = require('./progressController');
const { authenticate, authorize } = require('../../middleware/auth');

// Apply authentication middleware to all routes
router.use(authenticate);

// View progress board
router.get(
  '/board', 
  authorize('ADMIN', 'COMMUNE_OFFICER', 'HAMLET_OFFICER'), 
  progressController.getProgressBoard
);

module.exports = router;
