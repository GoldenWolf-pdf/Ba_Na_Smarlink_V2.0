const express = require('express');
const router = express.Router();
const summaryController = require('./summaryController');
const { authenticate, authorize } = require('../../../middleware/auth');

router.post('/generate', authenticate, authorize(['ADMIN', 'COMMITTEE', 'COMMUNE_STAFF', 'VILLAGE_HEAD', 'HAMLET_HEAD']), summaryController.generate);
router.post('/export', authenticate, authorize(['ADMIN', 'COMMITTEE', 'COMMUNE_STAFF', 'VILLAGE_HEAD', 'HAMLET_HEAD']), summaryController.exportSummary);
router.get('/history', authenticate, authorize(['ADMIN', 'COMMITTEE', 'COMMUNE_STAFF', 'VILLAGE_HEAD', 'HAMLET_HEAD']), summaryController.getHistory);

module.exports = router;
