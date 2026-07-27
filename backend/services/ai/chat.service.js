const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { detectIntent } = require('./intent.service');
const { executeQuery } = require('./data.service');
const { formatContext } = require('./context.service');
const { buildPrompt } = require('./prompt.service');
const { generateAnswer } = require('../../module/AI/chatbot/gemini');
const { askQuestion: askRAG } = require('../../module/AI/chatbot/rag');

/**
 * Handle user chat message
 * @param {string} userId
 * @param {string} message
 * @param {string} sessionId
 * @returns {Promise<string>}
 */
async function handleChat(userId, message, sessionId) {
  // 1. Validate / Get Chat Session
  let session;
  if (sessionId) {
    session = await prisma.chatSession.findUnique({ where: { id: sessionId } });
  }
  if (!session) {
    session = await prisma.chatSession.create({
      data: {
        userId,
        status: 'ACTIVE',
        title: message.substring(0, 50)
      }
    });
  }

  // 2. Save User Message
  await prisma.chatMessage.create({
    data: {
      chatSessionId: session.id,
      senderUserId: userId,
      senderType: 'USER',
      content: message,
      contentType: 'TEXT'
    }
  });

  // 3. Get recent history (last 5 messages)
  const history = await prisma.chatMessage.findMany({
    where: { chatSessionId: session.id },
    orderBy: { createdAt: 'asc' },
    take: 10
  });

  // 4. Detect Intent
  const intent = await detectIntent(message);
  console.log(`[AI Chat] Detected Intent: ${intent}`);

  let reply = "";

  if (intent === 'GENERAL_RAG') {
    // 5a. RAG Logic
    const ragResult = await askRAG(message);
    reply = ragResult.answer;
  } else {
    // 5b. Database Intent Logic
    const data = await executeQuery(intent);
    const context = formatContext(intent, data);
    const prompt = buildPrompt(message, context, history);
    
    reply = await generateAnswer(prompt);
  }

  // 6. Save AI Reply
  await prisma.chatMessage.create({
    data: {
      chatSessionId: session.id,
      senderType: 'ASSISTANT',
      content: reply,
      contentType: 'TEXT'
    }
  });

  // Update session
  await prisma.chatSession.update({
    where: { id: session.id },
    data: { lastMessageAt: new Date() }
  });

  return {
    sessionId: session.id,
    reply: reply
  };
}

module.exports = {
  handleChat
};
