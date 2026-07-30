const reportService = require('./reportService');

const getTasks = async (req, res) => {
  try {
    const tasks = await reportService.getAvailableTasks(req.user);
    res.status(200).json(tasks);
  } catch (error) {
    console.error('Lỗi khi lấy danh sách nhiệm vụ báo cáo:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

const getSubmission = async (req, res) => {
  try {
    const { taskId } = req.params;
    const result = await reportService.getOrCreateSubmission(taskId, req.user);
    res.status(200).json(result);
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu báo cáo:', error);
    res.status(400).json({ error: error.message || 'Lỗi server' });
  }
};

const saveSubmission = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { formData, submit } = req.body;
    
    if (!formData) {
      return res.status(400).json({ error: 'Dữ liệu form không hợp lệ' });
    }

    const updatedSubmission = await reportService.saveSubmission(taskId, req.user, formData, submit);
    res.status(200).json(updatedSubmission);
  } catch (error) {
    console.error('Lỗi khi lưu báo cáo:', error);
    res.status(400).json({ error: error.message || 'Lỗi server' });
  }
};

const uploadAttachment = async (req, res) => {
  try {
    const { taskId } = req.params;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ success: false, error: 'Không tìm thấy file tải lên.' });
    }

    const attachment = await reportService.uploadAttachment(taskId, req.user, file);
    res.status(201).json({ success: true, message: 'Upload successful', data: attachment });
  } catch (error) {
    console.error('Lỗi khi upload file:', error);
    res.status(400).json({ success: false, error: error.message || 'Lỗi server' });
  }
};

const deleteAttachment = async (req, res) => {
  try {
    const { taskId, attachmentId } = req.params;
    await reportService.deleteAttachment(taskId, attachmentId, req.user);
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Lỗi khi xóa file:', error);
    res.status(400).json({ error: error.message || 'Lỗi server' });
  }
};

module.exports = {
  getTasks,
  getSubmission,
  saveSubmission,
  uploadAttachment,
  deleteAttachment
};
