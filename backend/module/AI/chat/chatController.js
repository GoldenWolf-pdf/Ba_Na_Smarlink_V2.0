const { handleChat } = require('../../../services/ai/chat.service');

async function sendMessage(req, res) {
  try {
    const userId = req.user?.userId;
    const { message, sessionId } = req.body;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const result = await handleChat(userId, message, sessionId);
    return res.status(200).json(result);
  } catch (error) {
    console.error("Error in chat sendMessage:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

module.exports = {
  sendMessage
};
