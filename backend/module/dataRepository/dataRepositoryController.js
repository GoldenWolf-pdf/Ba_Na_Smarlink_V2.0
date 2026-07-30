const dataRepositoryService = require('./dataRepositoryService');

const getFolders = async (req, res) => {
  try {
    const { parentId } = req.query;
    const folders = await dataRepositoryService.getFolders(req.user, parentId);
    res.status(200).json({ folders });
  } catch (error) {
    console.error('Error getting folders:', error);
    res.status(500).json({ error: error.message || 'Server error' });
  }
};

const createFolder = async (req, res) => {
  try {
    const folder = await dataRepositoryService.createFolder(req.user, req.body);
    res.status(201).json({ folder });
  } catch (error) {
    console.error('Error creating folder:', error);
    res.status(400).json({ error: error.message || 'Server error' });
  }
};

const getFiles = async (req, res) => {
  try {
    const { folderId, search } = req.query;
    const files = await dataRepositoryService.getFiles(req.user, folderId, search);
    res.status(200).json({ files });
  } catch (error) {
    console.error('Error getting files:', error);
    res.status(500).json({ error: error.message || 'Server error' });
  }
};

const uploadFile = async (req, res) => {
  try {
    let { folderId } = req.body;
    if (folderId === 'null' || folderId === 'undefined' || folderId === '') {
      folderId = null;
    }
    
    const file = req.file;
    if (!file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }
    
    const attachment = await dataRepositoryService.uploadFile(req.user, file, folderId);
    res.status(201).json({ 
      success: true, 
      message: 'Upload successful', 
      data: attachment 
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    res.status(400).json({ success: false, error: error.message || 'Server error' });
  }
};

const downloadFile = async (req, res) => {
  try {
    const { id } = req.params;
    const { buffer, fileName, mimeType } = await dataRepositoryService.downloadFile(req.user, id);
    
    res.setHeader('Content-Type', mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`);
    res.send(buffer);
  } catch (error) {
    console.error('Error downloading file:', error);
    res.status(403).json({ error: error.message || 'Access denied' });
  }
};

module.exports = {
  getFolders,
  createFolder,
  getFiles,
  uploadFile,
  downloadFile
};
