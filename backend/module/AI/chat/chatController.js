const mockChatbotService = require('./MockChatbotService');
const prisma = require('../../../config/prisma');
const mockRAGService = require('./MockRAGService');
const storageService = require('../../../services/storage.service');

async function sendMessage(req, res) {
  try {
    const userId = req.user?.id;
    const { message, sessionId } = req.body;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const result = await mockChatbotService.handleChat(userId, message, sessionId);
    return res.status(200).json(result);
  } catch (error) {
    console.error("Error in chat sendMessage:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

async function ingestContext(req, res) {
  try {
    const { attachmentId } = req.body;
    if (!attachmentId) return res.status(400).json({ error: "attachmentId is required" });

    const attachment = await prisma.attachment.findUnique({ where: { id: attachmentId } });
    if (!attachment) return res.status(404).json({ error: "Attachment not found" });

    const result = await mockRAGService.ingestFile(attachment.storageKey, attachment.fileName);
    return res.status(200).json({ success: true, result });
  } catch (error) {
    console.error("Error in ingestContext:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

async function uploadContext(req, res) {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "No file uploaded" });

    const uploadResult = await storageService.uploadFile(file, `ai-context/${new Date().getFullYear()}/${req.user.id}`);
    
    // Create temporary attachment for tracking if needed, but not strictly required
    const result = await mockRAGService.ingestFile(uploadResult.storageKey, uploadResult.fileName);
    
    return res.status(200).json({ success: true, result });
  } catch (error) {
    console.error("Error in uploadContext:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

module.exports = {
  sendMessage,
  ingestContext,
  uploadContext
};
