const { generateJSON } = require('../../module/AI/chatbot/gemini');

// Schema to classify user intent
const intentSchema = {
  type: "OBJECT",
  properties: {
    intent: {
      type: "STRING",
      description: "The primary intent of the user. Choose from: COUNT_HAMLETS, COUNT_TASKS, COUNT_REPORTS, COUNT_PENDING_REPORTS, GET_VALIDATION_RESULT, GET_POPULATION, GET_POOR_HOUSEHOLDS, GET_LARGEST_HAMLET, READ_REPORT_HISTORY, GENERAL_RAG, OTHER",
    },
    confidence: {
      type: "NUMBER",
      description: "Confidence score from 0.0 to 1.0",
    }
  },
  required: ["intent", "confidence"]
};

/**
 * Detects the intent of the user query.
 * @param {string} query 
 * @returns {Promise<string>} Intent category
 */
async function detectIntent(query) {
  const prompt = `Phân loại câu hỏi của người dùng vào một trong các mục đích sau:
- COUNT_HAMLETS: Hỏi về số lượng thôn (Có bao nhiêu thôn?)
- COUNT_TASKS: Hỏi về số lượng nhiệm vụ, trạng thái nhiệm vụ (Có bao nhiêu nhiệm vụ? Bao nhiêu nhiệm vụ đang thực hiện? Nhiệm vụ quá hạn?)
- COUNT_REPORTS: Hỏi về số lượng báo cáo, báo cáo đã hoàn thành
- COUNT_PENDING_REPORTS: Hỏi về số lượng báo cáo chưa nộp, chưa nộp báo cáo
- GET_VALIDATION_RESULT: Hỏi về kết quả kiểm tra dữ liệu, tại sao thôn bị cảnh báo/lỗi, kết quả AI Validation của nhiệm vụ, các lỗi thường gặp trong báo cáo.
- READ_REPORT_HISTORY: Hỏi về báo cáo tổng hợp, đọc báo cáo, tóm tắt báo cáo đã tạo, "Báo cáo tháng 6 nói gì?"
- GET_POPULATION: Hỏi về dân số, tổng dân số
- GET_POOR_HOUSEHOLDS: Hỏi về hộ nghèo, số hộ nghèo, top thôn nhiều hộ nghèo
- GET_LARGEST_HAMLET: Hỏi về thôn lớn nhất, thôn đông dân nhất
- GENERAL_RAG: Các câu hỏi khác liên quan đến tìm kiếm thông tin trong tài liệu đã upload, hỏi đáp chung, không thuộc các loại trên.
- OTHER: Hỏi đáp linh tinh, chào hỏi.

Câu hỏi: "${query}"`;

  try {
    const result = await generateJSON(prompt, intentSchema);
    if (result && result.intent) {
      return result.intent;
    }
    return "GENERAL_RAG";
  } catch (error) {
    console.error("Intent detection failed, falling back to GENERAL_RAG", error);
    return "GENERAL_RAG";
  }
}

module.exports = {
  detectIntent
};
