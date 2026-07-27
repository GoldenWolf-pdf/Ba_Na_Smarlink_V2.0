const { aggregateData } = require('./summary-builder');
const { generateAnswer } = require('../../module/AI/chatbot/gemini');

async function generateSummary(options) {
  const data = await aggregateData(options);

  // Xây dựng prompt cho Gemini
  const prompt = `Bạn là AI Tổng hợp báo cáo của hệ thống Ba Na SmartLink. 
Dựa vào các số liệu thống kê sau đây, hãy viết một đoạn tóm tắt ngắn gọn, chuyên nghiệp (khoảng 3-5 câu) để hiển thị ở đầu báo cáo. 
KHÔNG được tự bịa ra số liệu. CHỈ sử dụng số liệu được cung cấp.

THÔNG TIN BÁO CÁO:
- Kỳ báo cáo: ${new Date(options.dateRange.from).toLocaleDateString('vi-VN')} đến ${new Date(options.dateRange.to).toLocaleDateString('vi-VN')}
- Tổng số báo cáo thôn đã xử lý: ${data.current.totalReports} (Hợp lệ: ${data.current.validCount})

SỐ LIỆU CHÍNH:
- Tổng dân số: ${data.current.stats['Tổng dân số']} (Kỳ trước: ${data.prev.stats['Tổng dân số']})
- Hộ nghèo: ${data.current.stats['Hộ nghèo']} (Kỳ trước: ${data.prev.stats['Hộ nghèo']})

KẾT QUẢ KIỂM TRA AI:
- Số cảnh báo: ${data.validation.warnings}
- Số lỗi: ${data.validation.errors}
- Một số lỗi điển hình: ${data.validation.topErrors.join('; ')}

HƯỚNG DẪN VIẾT:
- Đề cập đến tổng dân số, hộ nghèo và sự biến động.
- Đề cập đến tỷ lệ báo cáo hợp lệ.
- Nêu bật nếu có lỗi dữ liệu từ AI Validation.
- Văn phong trang trọng, khách quan. Không dùng định dạng markdown dư thừa, trả về đoạn văn thuần túy có in đậm (strong) các số liệu quan trọng.`;

  let aiSummary = "";
  try {
    aiSummary = await generateAnswer(prompt);
  } catch (error) {
    console.error("Lỗi khi gọi Gemini tạo AI Summary:", error);
    aiSummary = "Lỗi tạo nhận xét tự động từ AI. Vui lòng kiểm tra lại hệ thống.";
  }

  return {
    title: `BÁO CÁO TỔNG HỢP`,
    date: new Date().toLocaleDateString('vi-VN'),
    dateRange: options.dateRange,
    aiSummary,
    statistics: data.statistics,
    chartData: data.validation.scores,
    generatedAt: new Date().toISOString()
  };
}

module.exports = {
  generateSummary
};
