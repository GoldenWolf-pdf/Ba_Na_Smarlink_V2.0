const reportTaskService = require('./reportTaskService');

const getAllTasks = async (req, res) => {
  try {
    const tasks = await reportTaskService.getAllTasks(req.user);
    res.status(200).json(tasks);
  } catch (error) {
    console.error('Lỗi khi lấy danh sách nhiệm vụ báo cáo:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
};

const getHamlets = async (req, res) => {
  try {
    const villageId = (req.user.role.code === 'ADMIN' && req.query.villageId) 
      ? req.query.villageId 
      : req.user.villageId;

    if (!villageId) {
       return res.status(400).json({ error: 'Không xác định được xã (villageId)' });
    }

    const hamlets = await reportTaskService.getHamletsByVillage(villageId);
    res.status(200).json(hamlets);
  } catch (error) {
    console.error('Lỗi khi lấy danh sách thôn:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
};

const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await reportTaskService.getTaskById(id, req.user);
    
    if (!task) {
      return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ báo cáo' });
    }
    
    res.status(200).json(task);
  } catch (error) {
    console.error('Lỗi khi lấy chi tiết nhiệm vụ báo cáo:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, dueDate, status, assignedHamletIds } = req.body;
    
    // Validate required fields
    if (!title || !dueDate || !status) {
      return res.status(400).json({ error: 'Tiêu đề, hạn nộp và trạng thái là bắt buộc' });
    }

    if (!req.user.villageId && req.user.role.code !== 'ADMIN') {
      return res.status(400).json({ error: 'Cán bộ không thuộc xã nào, không thể tạo nhiệm vụ' });
    }

    const villageId = (req.user.role.code === 'ADMIN' && req.body.villageId) 
      ? req.body.villageId 
      : req.user.villageId;

    if (!villageId) {
       return res.status(400).json({ error: 'Không xác định được xã (villageId)' });
    }

    const newTask = await reportTaskService.createTask({
      title,
      description,
      dueDate: new Date(dueDate),
      status,
      villageId,
      createdBy: req.user.id
    }, assignedHamletIds, req.user.id);

    res.status(201).json(newTask);
  } catch (error) {
    console.error('Lỗi khi tạo nhiệm vụ báo cáo:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, dueDate, status, assignedHamletIds } = req.body;
    
    // Check existence and permission
    const existingTask = await reportTaskService.getTaskById(id, req.user);
    if (!existingTask) {
      return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ báo cáo hoặc không có quyền' });
    }

    const dataToUpdate = {};
    if (title !== undefined) dataToUpdate.title = title;
    if (description !== undefined) dataToUpdate.description = description;
    if (dueDate !== undefined) dataToUpdate.dueDate = new Date(dueDate);
    if (status !== undefined) dataToUpdate.status = status;

    const updatedTask = await reportTaskService.updateTask(id, dataToUpdate, assignedHamletIds, req.user.id);
    res.status(200).json(updatedTask);
  } catch (error) {
    console.error('Lỗi khi cập nhật nhiệm vụ báo cáo:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check existence and permission
    const existingTask = await reportTaskService.getTaskById(id, req.user);
    if (!existingTask) {
      return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ báo cáo hoặc không có quyền' });
    }

    await reportTaskService.softDeleteTask(id, req.user.id);
    res.status(200).json({ message: 'Xóa nhiệm vụ báo cáo thành công' });
  } catch (error) {
    console.error('Lỗi khi xóa nhiệm vụ báo cáo:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
};

const uploadAttachment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Không có file được tải lên' });
    }
    const attachment = await reportTaskService.uploadAttachment(id, req.user, req.file);
    res.status(201).json({ success: true, message: 'Tải file lên thành công', data: attachment });
  } catch (error) {
    console.error('Lỗi tải file đính kèm:', error);
    res.status(400).json({ success: false, error: error.message || 'Lỗi máy chủ nội bộ' });
  }
};

const deleteAttachment = async (req, res) => {
  try {
    const { id, attachmentId } = req.params;
    await reportTaskService.deleteAttachment(id, attachmentId, req.user);
    res.status(200).json({ message: 'Xóa file thành công' });
  } catch (error) {
    console.error('Lỗi xóa file đính kèm:', error);
    res.status(500).json({ error: error.message || 'Lỗi máy chủ nội bộ' });
  }
};

const getWorkspace = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await reportTaskService.getTaskWorkspaceData(id, req.user);
    res.status(200).json(data);
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu Workspace:', error);
    res.status(500).json({ error: error.message || 'Lỗi máy chủ nội bộ' });
  }
};

const reviewSubmission = async (req, res) => {
  try {
    const { id, submissionId } = req.params;
    const { action, errorType, comment } = req.body;
    
    if (!action || (action !== 'APPROVE' && action !== 'REJECT')) {
      return res.status(400).json({ error: 'Action không hợp lệ' });
    }

    const updated = await reportTaskService.reviewSubmission(id, submissionId, req.user, action, errorType, comment);
    res.status(200).json(updated);
  } catch (error) {
    console.error('Lỗi khi duyệt báo cáo:', error);
    res.status(500).json({ error: error.message || 'Lỗi máy chủ nội bộ' });
  }
};

module.exports = {
  getAllTasks,
  getHamlets,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  uploadAttachment,
  deleteAttachment,
  getWorkspace,
  reviewSubmission
};
