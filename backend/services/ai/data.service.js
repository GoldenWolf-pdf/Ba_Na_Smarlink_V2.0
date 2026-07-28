const { PrismaClient } = require('@prisma/client'); 
const prisma = require('../../config/prisma');

async function countHamlets() {
  const count = await prisma.hamlet.count();
  return { totalHamlets: count };
}

async function countTasks() {
  const [total, inProgress, completed, overdue] = await Promise.all([
    prisma.reportTask.count(),
    prisma.reportTask.count({ where: { status: 'IN_PROGRESS' } }),
    prisma.reportTask.count({ where: { status: 'COMPLETED' } }),
    prisma.reportTask.count({ where: { status: 'OVERDUE' } })
  ]);
  return { total, inProgress, completed, overdue };
}

async function countReports() {
  const [total, submitted, valid] = await Promise.all([
    prisma.reportSubmission.count(),
    prisma.reportSubmission.count({ where: { status: 'SUBMITTED' } }),
    prisma.reportSubmission.count({ where: { status: 'VALID' } })
  ]);
  return { total, submitted, valid };
}

async function countPendingReports() {
  const pending = await prisma.reportSubmission.count({ where: { status: 'DRAFT' } });
  return { pendingReports: pending };
}

async function getPopulation() {
  return { message: "Dữ liệu dân số chi tiết được lưu trong các báo cáo định dạng Excel/PDF (RAG)." };
}

async function getPoorHouseholds() {
  return { message: "Dữ liệu hộ nghèo chi tiết được lưu trong các báo cáo định dạng Excel/PDF (RAG)." };
}

async function getLargestHamlet() {
  return { message: "Thông tin về thôn lớn nhất có thể được tìm thấy trong tài liệu báo cáo đã tải lên." };
}

async function getValidationResult() {
  const latestValidation = await prisma.taskValidation.findFirst({
    orderBy: { validatedAt: 'desc' },
    include: {
      reportTask: true,
      details: true
    }
  });

  if (!latestValidation) return { message: "Chưa có dữ liệu kiểm tra AI (Validation) nào trong hệ thống." };

  return {
    taskTitle: latestValidation.reportTask.title,
    validCount: latestValidation.validCount,
    warningCount: latestValidation.warningCount,
    errorCount: latestValidation.errorCount,
    aiSummary: latestValidation.aiSummary,
    details: latestValidation.details.map(d => ({
      hamletName: d.hamletName,
      status: d.status,
      score: d.score,
      errors: d.errors,
      warnings: d.warnings
    }))
  };
}

async function readReportHistory() {
  const latestReport = await prisma.reportHistory.findFirst({
    orderBy: { createdAt: 'desc' }
  });
  if (!latestReport) return { message: "Chưa có báo cáo tổng hợp nào được tạo." };
  return { 
    title: latestReport.title,
    summary: latestReport.summary,
    type: latestReport.type
  };
}

async function executeQuery(intent) {
  switch (intent) {
    case 'COUNT_HAMLETS': return countHamlets();
    case 'COUNT_TASKS': return countTasks();
    case 'COUNT_REPORTS': return countReports();
    case 'COUNT_PENDING_REPORTS': return countPendingReports();
    case 'GET_POPULATION': return getPopulation();
    case 'GET_POOR_HOUSEHOLDS': return getPoorHouseholds();
    case 'GET_LARGEST_HAMLET': return getLargestHamlet();
    case 'GET_VALIDATION_RESULT': return getValidationResult();
    case 'READ_REPORT_HISTORY': return readReportHistory();
    default: return null;
  }
}

module.exports = {
  executeQuery
};
