const express = require('express');
const router = express.Router();
const chatController = require('./chatController');
const { verifyToken } = require('../../auth/middleware');

router.post('/message', verifyToken, chatController.sendMessage);

module.exports = router; 
