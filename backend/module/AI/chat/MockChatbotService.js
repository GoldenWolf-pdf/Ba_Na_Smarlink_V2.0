const prisma = require('../../../config/prisma');
const intentResolver = require('./ChatIntentResolver');

class MockChatbotService {
  async handleChat(userId, message, sessionId) {
    // 1. Save user message to database
    let session = null;
    if (sessionId) {
      session = await prisma.chatSession.findUnique({ where: { id: sessionId } });
    }
    
    if (!session) {
      session = await prisma.chatSession.create({
        data: {
          userId,
          title: message.substring(0, 30) + '...',
          status: 'ACTIVE'
        }
      });
    }

    // Save User Message
    await prisma.chatMessage.create({
      data: {
        chatSessionId: session.id,
        senderUserId: userId,
        senderType: 'USER',
        content: message,
        contentType: 'text'
      }
    });

    // 2. Resolve intent
    const { reply } = await intentResolver.resolveIntent(message);

    // 3. Simulate processing time (2-3s)
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 1000));

    // 4. Save AI Response
    const aiMessage = await prisma.chatMessage.create({
      data: {
        chatSessionId: session.id,
        senderType: 'ASSISTANT',
        content: reply,
        contentType: 'text'
      }
    });

    // Update last message at
    await prisma.chatSession.update({
      where: { id: session.id },
      data: { lastMessageAt: new Date() }
    });

    return {
      sessionId: session.id,
      reply: aiMessage.content,
      messageId: aiMessage.id
    };
  }
}

module.exports = new MockChatbotService();
