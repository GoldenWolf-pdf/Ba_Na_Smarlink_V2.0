const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const MOCK_SUMMARY = `✔ Đúng mẫu báo cáo
✔ Đầy đủ trường bắt buộc
✔ Định dạng dữ liệu đúng
✔ Tính nhất quán logic
✔ So sánh với dữ liệu lịch sử
❌ Phát hiện giá trị bất thường`;

const MOCK_REPORTS = [
  {
    hamletName: "Thôn Phú Hòa 1",
    status: "INVALID",
    errors: [
      {
        field: "Số vụ bạo lực",
        message: "Thôn Phú Hòa 1 ghi nhận số vụ bạo lực cao bất thường so với các thôn còn lại trong cùng kỳ.\nKhuyến nghị: Đề nghị kiểm tra lại số liệu hoặc bổ sung giải trình nếu số liệu là chính xác."
      }
    ]
  },
  {
    hamletName: "Thôn Thạch Nham Đông",
    status: "INVALID",
    errors: [
      {
        field: "Tổng số nhân khẩu",
        message: "Tổng số nhân khẩu của Thôn Thạch Nham Đông cao hơn đáng kể so với các thôn khác.\nKhuyến nghị: Xác minh lại dữ liệu dân số hoặc bổ sung giải thích về biến động dân cư."
      }
    ]
  }
];

class MockValidationService {
  async getTasksForValidation() {
    const tasks = await prisma.reportTask.findMany({
      where: { deletedAt: null },
      include: {
        reportSubmissions: {
          include: { hamlet: true }
        },
        village: true
      }
    });

    return tasks.map(task => {
      const submissions = task.reportSubmissions || [];
      const totalHamlets = 6;
      return {
        id: task.id,
        title: task.title,
        status: task.status,
        dueDate: task.dueDate,
        villageName: task.village?.name || 'Xã Hòa Nhơn',
        submissionCount: submissions.length,
        totalHamlets: totalHamlets
      };
    });
  }

  async validateTask(taskId) {
    const task = await prisma.reportTask.findUnique({
      where: { id: taskId }
    });

    if (!task) {
      throw new Error("Task not found");
    }

    // Simulate AI processing time (4-6s)
    await new Promise(resolve => setTimeout(resolve, 4000 + Math.random() * 2000));

    return {
      isFile: false,
      taskTitle: task.title,
      totalReports: 6,
      validCount: 5,
      errorCount: 1,
      warningCount: 0,
      aiSummary: MOCK_SUMMARY,
      reports: MOCK_REPORTS
    };
  }

  async validateFile(file) {
    // Simulate AI processing time (4-6s)
    await new Promise(resolve => setTimeout(resolve, 4000 + Math.random() * 2000));

    return {
      isFile: true,
      fileName: file.originalname,
      totalReports: 1,
      validCount: 0,
      errorCount: 1,
      warningCount: 0,
      aiSummary: MOCK_SUMMARY,
      reports: MOCK_REPORTS
    };
  }

  async getValidationResult(validationId) {
    return {
      isFile: false,
      taskTitle: "Demo Task",
      totalReports: 6,
      validCount: 5,
      errorCount: 1,
      warningCount: 0,
      aiSummary: MOCK_SUMMARY,
      reports: MOCK_REPORTS
    };
  }
}

module.exports = new MockValidationService();
