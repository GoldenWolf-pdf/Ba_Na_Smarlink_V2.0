function buildPrompt(query, context, chatHistory = []) {
  // Format chat history
  let historyString = "";
  if (chatHistory && chatHistory.length > 0) {
    historyString = "LỊCH SỬ TRÒ CHUYỆN:\n" + chatHistory.map(msg => {
      const role = msg.senderType === 'USER' ? 'Người dùng' : 'AI';
      return `${role}: ${msg.content}`;
    }).join("\n") + "\n\n";
  }

  return `Bạn là AI Trợ lý thông minh của hệ thống Ba Na SmartLink. 
Bạn có nhiệm vụ giải đáp các câu hỏi của người dùng một cách chính xác, ngắn gọn và dễ hiểu.
Nếu có dữ liệu trong phần CONTEXT, hãy dựa vào đó để trả lời. Không được tự bịa ra số liệu.
Trình bày đẹp, có thể dùng Markdown (in đậm, danh sách).

${historyString}CONTEXT (Dữ liệu từ Database hoặc Tài liệu):
${context}

CÂU HỎI CỦA NGƯỜI DÙNG:
${query}

TRẢ LỜI:`;
}

module.exports = {
  buildPrompt
};
