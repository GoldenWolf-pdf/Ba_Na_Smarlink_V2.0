const express = require('express');
const router = express.Router();
const dataRepositoryController = require('./dataRepositoryController');
const { authenticate, authorize } = require('../../middleware/auth');
const multer = require('multer');

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.use(authenticate);

// Folder routes
router.get(
  '/folders',
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF', 'HAMLET_OFFICER'),
  dataRepositoryController.getFolders
);

router.post(
  '/folders',
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF'),
  dataRepositoryController.createFolder
);

// File routes
router.get(
  '/files',
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF', 'HAMLET_OFFICER'),
  dataRepositoryController.getFiles
);

router.post(
  '/files/upload',
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF', 'HAMLET_OFFICER'),
  upload.single('file'),
  dataRepositoryController.uploadFile
);

router.get(
  '/download/:id',
  authorize('ADMIN', 'COMMUNE_OFFICER', 'COMMUNE_STAFF', 'HAMLET_OFFICER'),
  dataRepositoryController.downloadFile
);

module.exports = router;
