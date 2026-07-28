const express = require('express');
const router = express.Router();
const activityLogController = require('./activityLogController');
const { authenticate } = require('../../middleware/auth');

router.use(authenticate);
router.get('/', activityLogController.getRecentActivities);

module.exports = router;
