const express = require('express');
const router = express.Router();
const userController = require('./userController');
const { authenticate, authorize } = require('../../middleware/auth');

router.use(authenticate);

// Only ADMIN and COMMUNE_OFFICER can manage/view users
router.get('/', authorize('ADMIN', 'COMMUNE_OFFICER'), userController.getAllUsers);

module.exports = router;
