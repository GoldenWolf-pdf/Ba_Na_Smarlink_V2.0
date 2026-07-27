function formatContext(intent, data) {
  if (!data) return "Không có dữ liệu từ Database.";
  
  switch (intent) {
    case 'COUNT_HAMLETS':
      return `Hệ thống hiện có tổng cộng ${data.totalHamlets} thôn.`;
    case 'COUNT_TASKS':
      return `Tổng số nhiệm vụ: ${data.total}. Trong đó: đang thực hiện (${data.inProgress}), đã hoàn thành (${data.completed}), quá hạn (${data.overdue}).`;
    case 'COUNT_REPORTS':
      return `Tổng số báo cáo: ${data.total}. Đã nộp: ${data.submitted}. Đã hợp lệ: ${data.valid}.`;
    case 'COUNT_PENDING_REPORTS':
      return `Số báo cáo chưa nộp (đang ở trạng thái nháp): ${data.pendingReports}.`;
    case 'GET_VALIDATION_RESULT':
      if (data.message) return data.message;
      return `Kết quả AI Validation nhiệm vụ "${data.taskTitle}":
- Hợp lệ: ${data.validCount} báo cáo
- Cảnh báo: ${data.warningCount} báo cáo
- Lỗi: ${data.errorCount} báo cáo
Nhận xét tổng quan của AI: ${data.aiSummary || 'Không có nhận xét.'}
Chi tiết lỗi/cảnh báo: ${JSON.stringify(data.details.filter(d => d.status !== 'VALID').slice(0, 5))}`;
    case 'READ_REPORT_HISTORY':
      if (data.message) return data.message;
      return `Báo cáo mới nhất: "${data.title}" (Kỳ báo cáo: ${data.type}). Tóm tắt: ${data.summary || 'Không có tóm tắt.'}`;
    case 'GET_POPULATION':
    case 'GET_POOR_HOUSEHOLDS':
    case 'GET_LARGEST_HAMLET':
      return data.message || "Dữ liệu chưa sẵn sàng trong Database.";
    default:
      return JSON.stringify(data);
  }
}

module.exports = {
  formatContext
};
