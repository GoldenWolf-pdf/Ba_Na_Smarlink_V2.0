const express = require('express');
const router = express.Router();
const notificationController = require('./notificationController');
const { authenticate } = require('../../middleware/auth');

router.get('/', authenticate, notificationController.getNotifications);
router.get('/unread-count', authenticate, notificationController.getUnreadCount);
router.put('/read-all', authenticate, notificationController.markAllAsRead);
router.put('/:id/read', authenticate, notificationController.markAsRead);

module.exports = router;
