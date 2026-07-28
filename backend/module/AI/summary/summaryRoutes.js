const express = require('express');
const router = express.Router();
const summaryController = require('./summaryController');
const { authenticate, authorize } = require('../../../middleware/auth');

router.post('/generate', authenticate, authorize('ADMIN', 'COMMUNE_OFFICER'), summaryController.generate);
router.post('/export', authenticate, authorize('ADMIN', 'COMMUNE_OFFICER'), summaryController.exportSummary);
router.get('/history', authenticate, authorize('ADMIN', 'COMMUNE_OFFICER'), summaryController.getHistory);

module.exports = router;
