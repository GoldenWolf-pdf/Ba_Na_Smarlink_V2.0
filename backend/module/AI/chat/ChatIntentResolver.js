const prisma = require('../../../config/prisma');

class ChatIntentResolver {
  async resolveIntent(message) {
    const msg = message.toLowerCase();
    
    // Mock Intent 1: Thôn nào chưa nộp?
    if (msg.includes('chưa nộp') || msg.includes('ai chưa nộp') || msg.includes('thiếu') || msg.includes('còn thôn nào')) {
      return {
        intent: 'MISSING_REPORTS',
        reply: "Hiện tại còn 01 thôn chưa nộp báo cáo là Thôn 2. Đề nghị nhắc đơn vị hoàn thành và nộp trước thời hạn để hệ thống có thể tổng hợp đầy đủ dữ liệu."
      };
    }
    
    // Mock Intent 2: Dân số Thôn Phú Hòa 1
    if (msg.includes('phú hòa 1') && (msg.includes('dân số') || msg.includes('nhân khẩu') || msg.includes('người'))) {
      // Chatbot reads from database logically
      const hasReport = await prisma.reportSubmission.findFirst({
        where: { hamlet: { name: 'Thôn Phú Hòa 1' } }
      });
      if (hasReport) {
        return {
          intent: 'HAMLET_POPULATION',
          reply: "Theo dữ liệu báo cáo hiện tại, tổng số nhân khẩu của Thôn Phú Hòa 1 là 587 người."
        };
      } else {
        return {
          intent: 'HAMLET_POPULATION',
          reply: "Hiện chưa có dữ liệu của Thôn Phú Hòa 1. Vui lòng tải lên báo cáo để hệ thống có thể tra cứu."
        };
      }
    }
    
    // Mock Intent 3: Tổng số báo cáo/tài liệu
    if (msg.includes('bao nhiêu báo cáo') || msg.includes('bao nhiêu file') || msg.includes('bao nhiêu tài liệu') || msg.includes('số lượng')) {
      const reportCount = await prisma.reportSubmission.count();
      const fileCount = await prisma.attachment.count();
      return {
        intent: 'STATS',
        reply: `Hiện tại hệ thống đang có ${reportCount} báo cáo đã nộp và ${fileCount} tài liệu được lưu trữ trong Kho dữ liệu.`
      };
    }
    
    // Mock Intent 4: Hello
    if (msg.includes('xin chào') || msg.includes('hello') || msg.includes('chào ai') || msg.includes('hi')) {
      return {
        intent: 'GREETING',
        reply: "Xin chào! Tôi là trợ lý AI của Ba Na SmartLink. Tôi có thể hỗ trợ tra cứu dữ liệu báo cáo, tiến độ nộp báo cáo, kho dữ liệu và trả lời các câu hỏi liên quan."
      };
    }
    
    // Mock Intent 5: Fallback
    return {
      intent: 'UNKNOWN',
      reply: "Xin lỗi, hiện tại phiên bản Demo chỉ hỗ trợ một số câu hỏi mẫu liên quan đến báo cáo, dữ liệu thôn và tiến độ nộp báo cáo."
    };
  }
}

module.exports = new ChatIntentResolver();
