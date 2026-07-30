const validationService = require('../../../services/ai/validation.service');

async function getTasksForValidation(req, res) {
  try {
    const tasks = await validationService.getTasksForValidation();
    return res.status(200).json({ tasks });
  } catch (error) {
    console.error('Error in getTasksForValidation:', error);
    return res.status(500).json({ error: error.message });
  }
}

async function validateTask(req, res) {
  try {
    const { taskId } = req.body;
    if (!taskId) {
      return res.status(400).json({ error: 'taskId is required.' });
    }
    const result = await validationService.validateTask(taskId);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Error in validateTask:', error);
    return res.status(500).json({ error: error.message });
  }
}

async function validateFile(req, res) {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }
    const result = await validationService.validateFile(file);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Error in validateFile:', error);
    return res.status(500).json({ error: error.message });
  }
}

async function getValidationResult(req, res) {
  try {
    const { id } = req.params;
    const result = await validationService.getValidationResult(id);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Error in getValidationResult:', error);
    return res.status(500).json({ error: error.message });
  }
}

module.exports = {
  getTasksForValidation,
  validateTask,
  validateFile,
  getValidationResult
}; 
