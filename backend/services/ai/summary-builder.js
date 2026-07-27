const prisma = require('../../config/prisma');
const storageService = require('../../services/storage.service');

/**
 * Lấy form_data.json từ R2 cho một submission.
 */
async function getFormData(submission) {
  if (!submission.attachments || submission.attachments.length === 0) return null;
  const dataAttachment = submission.attachments.find(
    a => a.mimeType === 'application/json' && a.fileName === 'form_data.json'
  );
  if (!dataAttachment) return null;

  try {
    const buffer = await storageService.getFileBuffer(dataAttachment.storageKey);
    return JSON.parse(buffer.toString('utf-8'));
  } catch (err) {
    console.error(`Lỗi đọc form_data.json cho submission ${submission.id}:`, err.message);
    return null;
  }
}

/**
 * Tổng hợp dữ liệu
 */
async function aggregateData(options) {
  const { dateRange, scope } = options;

  // Lấy dữ liệu kỳ này
  const currentSubmissions = await prisma.reportSubmission.findMany({
    where: {
      submittedAt: {
        gte: new Date(dateRange.from),
        lte: new Date(dateRange.to)
      },
      status: { in: ['VALID', 'SUBMITTED', 'NEEDS_REVISION'] },
      deletedAt: null
    },
    include: {
      hamlet: true,
      attachments: true
    }
  });

  // Tính khoảng thời gian kỳ trước (ví dụ 30 ngày trước đó)
  const duration = new Date(dateRange.to).getTime() - new Date(dateRange.from).getTime();
  const prevFrom = new Date(new Date(dateRange.from).getTime() - duration);
  const prevTo = new Date(new Date(dateRange.from).getTime() - 1);

  const prevSubmissions = await prisma.reportSubmission.findMany({
    where: {
      submittedAt: {
        gte: prevFrom,
        lte: prevTo
      },
      status: { in: ['VALID', 'SUBMITTED', 'NEEDS_REVISION'] },
      deletedAt: null
    },
    include: {
      hamlet: true,
      attachments: true
    }
  });

  const aggregate = async (submissions) => {
    let stats = {
      'Tổng dân số': 0,
      'Nam': 0,
      'Nữ': 0,
      'Hộ nghèo': 0,
      'Trẻ em dưới 6 tuổi': 0,
      'Người cao tuổi (trên 60)': 0
    };
    
    let validCount = 0;
    
    for (const sub of submissions) {
      if (sub.status === 'VALID') validCount++;
      const formData = await getFormData(sub);
      if (formData) {
        for (const field of formData) {
          if (stats[field.name] !== undefined) {
            stats[field.name] += (parseFloat(field.value) || 0);
          }
        }
      }
    }
    return { stats, totalReports: submissions.length, validCount };
  };

  const currentData = await aggregate(currentSubmissions);
  const prevData = await aggregate(prevSubmissions);

  // Tính điểm AI Validation theo thôn cho kỳ hiện tại
  // Lấy các TaskValidation có liên quan đến các submissions hiện tại
  const currentTaskIds = [...new Set(currentSubmissions.map(s => s.reportTaskId))];
  const validations = await prisma.taskValidation.findMany({
    where: {
      reportTaskId: { in: currentTaskIds }
    },
    include: {
      details: true
    },
    orderBy: { validatedAt: 'desc' }
  });

  // Lọc lấy validation mới nhất cho mỗi task
  const latestValidations = {};
  for (const v of validations) {
    if (!latestValidations[v.reportTaskId]) {
      latestValidations[v.reportTaskId] = v;
    }
  }

  // Tổng hợp điểm và lỗi theo thôn
  const hamletScores = {};
  let totalWarnings = 0;
  let totalErrors = 0;
  let topErrors = [];

  for (const taskId in latestValidations) {
    const v = latestValidations[taskId];
    for (const detail of v.details) {
      hamletScores[detail.hamletName] = Math.max(hamletScores[detail.hamletName] || 0, detail.score || 0);
      
      if (detail.warnings) {
        totalWarnings += detail.warnings.length;
      }
      if (detail.errors) {
        totalErrors += detail.errors.length;
        topErrors.push(...detail.errors.map(e => `[${detail.hamletName}] ${e.message}`));
      }
    }
  }

  const chartData = Object.keys(hamletScores).map(name => ({
    name,
    score: hamletScores[name]
  }));

  // Tạo Statistics Table
  const statistics = [
    { label: "Tổng dân số", prev: prevData.stats['Tổng dân số'], curr: currentData.stats['Tổng dân số'] },
    { label: "Nam", prev: prevData.stats['Nam'], curr: currentData.stats['Nam'] },
    { label: "Nữ", prev: prevData.stats['Nữ'], curr: currentData.stats['Nữ'] },
    { label: "Hộ nghèo", prev: prevData.stats['Hộ nghèo'], curr: currentData.stats['Hộ nghèo'] },
    { label: "Trẻ em < 6 tuổi", prev: prevData.stats['Trẻ em dưới 6 tuổi'], curr: currentData.stats['Trẻ em dưới 6 tuổi'] },
    { label: "Người cao tuổi", prev: prevData.stats['Người cao tuổi (trên 60)'], curr: currentData.stats['Người cao tuổi (trên 60)'] }
  ].map(s => {
    const diff = s.curr - s.prev;
    let change = diff === 0 ? "0" : diff > 0 ? `+${diff} ↑` : `${diff} ↓`;
    // Đối với hộ nghèo, giảm là tốt, nên logic render có thể xử lý, ở đây chỉ tính số
    return {
      label: s.label,
      prev: s.prev.toLocaleString(),
      curr: s.curr.toLocaleString(),
      change
    };
  });

  return {
    current: currentData,
    prev: prevData,
    statistics,
    validation: {
      scores: chartData.length > 0 ? chartData : [{ name: 'Không có dữ liệu', score: 0 }],
      warnings: totalWarnings,
      errors: totalErrors,
      topErrors: topErrors.slice(0, 5) // Chỉ lấy 5 lỗi điển hình
    }
  };
}

module.exports = {
  aggregateData
};
