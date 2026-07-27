const express = require('express');
const router = express.Router();
const authController = require('./authController');
const { authenticate } = require('../../middleware/auth');

// POST /api/auth/login - Đăng nhập
router.post('/login', authController.login);

// POST /api/auth/logout - Đăng xuất (cần xác thực)
router.post('/logout', authenticate, authController.logout);

// GET /api/auth/me - Lấy thông tin user hiện tại (cần xác thực)
router.get('/me', authenticate, authController.getMe);

module.exports = router;
