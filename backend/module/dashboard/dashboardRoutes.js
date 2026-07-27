const express = require('express');
const router = express.Router();
const dashboardController = require('./dashboardController');
const { authenticate } = require('../../middleware/auth');

// Protect all routes
router.use(authenticate);

// Get Dashboard Stats
router.get('/', dashboardController.getDashboardStats);

module.exports = router;
