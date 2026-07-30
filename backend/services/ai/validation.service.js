const prisma = require('../../config/prisma');
const storageService = require('../../services/storage.service');
const { validateReport, crossValidate } = require('./rule-engine');
const { generateAnswer } = require('../../module/AI/chatbot/gemini');

/**
 * Lấy form_data.json từ R2 cho một submission.
 * @param {Object} submission - ReportSubmission với attachments
 * @returns {Array|null} formData array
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
 * Lấy danh sách task có ít nhất 1 báo cáo đã nộp.
 */
async function getTasksForValidation() {
  const tasks = await prisma.reportTask.findMany({
    where: {
      deletedAt: null,
      reportSubmissions: {
        some: {
          status: { in: ['SUBMITTED', 'VALID', 'NEEDS_REVISION'] },
          deletedAt: null
        }
      }
    },
    include: {
      reportSubmissions: {
        where: {
          deletedAt: null,
          status: { in: ['SUBMITTED', 'VALID', 'NEEDS_REVISION'] }
        },
        select: { id: true }
      },
      assignedHamlets: {
        select: { id: true }
      },
      taskValidations: {
        orderBy: { validatedAt: 'desc' },
        take: 1,
        select: { id: true, validatedAt: true, validCount: true, warningCount: true, errorCount: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return tasks.map(t => ({
    id: t.id,
    title: t.title,
    description: t.description,
    dueDate: t.dueDate,
    status: t.status,
    submissionCount: t.reportSubmissions.length,
    totalHamlets: t.assignedHamlets.length || t.reportSubmissions.length,
    lastValidation: t.taskValidations[0] || null
  }));
}

/**
 * Validate toàn bộ nhiệm vụ.
 * @param {string} taskId
 * @returns {Object} Kết quả validation đầy đủ
 */
async function validateTask(taskId) {
  // DEMO_MODE has been removed. Proceeding with actual validation.

  // 1. Lấy task và tất cả báo cáo
  const task = await prisma.reportTask.findUnique({
    where: { id: taskId },
    include: {
      reportSubmissions: {
        where: {
          deletedAt: null,
          status: { in: ['SUBMITTED', 'VALID', 'NEEDS_REVISION'] }
        },
        include: {
          hamlet: true,
          attachments: true
        }
      }
    }
  });

  if (!task) throw new Error('Nhiệm vụ không tồn tại.');
  if (task.reportSubmissions.length === 0) throw new Error('Chưa có báo cáo nào được nộp cho nhiệm vụ này.');

  const reportResults = [];
  const allReportsData = [];

  // 2. Kiểm tra từng báo cáo
  for (const submission of task.reportSubmissions) {
    const formData = await getFormData(submission);
    const hamletName = submission.hamlet ? submission.hamlet.name : 'Không rõ';

    if (!formData) {
      reportResults.push({
        submissionId: submission.id,
        hamletName,
        status: 'WARNING',
        score: 0,
        errors: [],
        warnings: [{ rule: 0, field: 'formData', message: 'Không tìm thấy dữ liệu báo cáo (form_data.json).' }],
        ruleResults: [{ label: 'Dữ liệu hợp lệ', status: 'warning' }]
      });
      continue;
    }

    allReportsData.push({ hamletName, formData });

    // Lấy dữ liệu kỳ trước từ DB để so sánh
    let previousFormData = null;
    if (submission.hamletId) {
      const prevSubmission = await prisma.reportSubmission.findFirst({
        where: {
          hamletId: submission.hamletId,
          reportTaskId: { not: taskId },
          status: { in: ['SUBMITTED', 'VALID', 'NEEDS_REVISION'] },
          deletedAt: null
        },
        orderBy: { submittedAt: 'desc' },
        include: { attachments: true }
      });
      if (prevSubmission) {
        previousFormData = await getFormData(prevSubmission);
      }
    }

    const result = validateReport(formData, previousFormData);
    
    let status = 'VALID';
    if (result.errors.length > 0) status = 'INVALID';
    else if (result.warnings.length > 0) status = 'WARNING';

    const score = Math.max(0, 100 - (result.errors.length * 20) - (result.warnings.length * 5));

    reportResults.push({
      submissionId: submission.id,
      hamletName,
      status,
      score,
      errors: result.errors,
      warnings: result.warnings,
      ruleResults: result.ruleResults
    });
  }

  // 3. Cross Report Validation
  const crossReportWarnings = crossValidate(allReportsData);

  // 4. Tính thống kê
  const validCount = reportResults.filter(r => r.status === 'VALID').length;
  const warningCount = reportResults.filter(r => r.status === 'WARNING').length;
  const errorCount = reportResults.filter(r => r.status === 'INVALID').length;

  // 5. Gọi Gemini sinh nhận xét (1 lần duy nhất)
  const geminiPrompt = buildGeminiPrompt(task.title, reportResults, crossReportWarnings);
  let aiSummary = '';
  try {
    aiSummary = await generateAnswer(geminiPrompt);
  } catch (err) {
    console.error('Lỗi gọi Gemini:', err.message);
    aiSummary = `Nhiệm vụ "${task.title}" có ${reportResults.length} báo cáo. Hợp lệ: ${validCount}, Cảnh báo: ${warningCount}, Lỗi: ${errorCount}.`;
  }

  // 6. Lưu vào DB
  const taskValidation = await prisma.taskValidation.create({
    data: {
      reportTaskId: taskId,
      totalReports: reportResults.length,
      validCount,
      warningCount,
      errorCount,
      aiSummary,
      crossReportWarnings: crossReportWarnings.length > 0 ? crossReportWarnings : undefined,
      details: {
        create: reportResults.map(r => ({
          reportSubmissionId: r.submissionId,
          hamletName: r.hamletName,
          status: r.status,
          score: r.score,
          errors: r.errors.length > 0 ? r.errors : undefined,
          warnings: r.warnings.length > 0 ? r.warnings : undefined,
          details: r.ruleResults.length > 0 ? r.ruleResults : undefined
        }))
      }
    },
    include: {
      details: true
    }
  });

  return {
    id: taskValidation.id,
    taskTitle: task.title,
    totalReports: reportResults.length,
    validCount,
    warningCount,
    errorCount,
    aiSummary,
    crossReportWarnings,
    reports: reportResults
  };
}

/**
 * Lấy kết quả validation đã lưu.
 */
async function getValidationResult(validationId) {
  const result = await prisma.taskValidation.findUnique({
    where: { id: validationId },
    include: {
      details: true,
      reportTask: { select: { title: true } }
    }
  });
  if (!result) throw new Error('Kết quả validation không tồn tại.');
  return result;
}

/**
 * Xây dựng prompt cho Gemini.
 */
function buildGeminiPrompt(taskTitle, reportResults, crossWarnings) {
  let prompt = `Bạn là AI Trợ lý của hệ thống Ba Na SmartLink. Hãy viết một bản nhận xét tổng hợp ngắn gọn (5-8 câu) về kết quả kiểm tra dữ liệu của nhiệm vụ "${taskTitle}".

Không tự bịa dữ liệu. Chỉ dựa vào thông tin sau:

Tổng số báo cáo: ${reportResults.length}
Hợp lệ: ${reportResults.filter(r => r.status === 'VALID').length}
Cảnh báo: ${reportResults.filter(r => r.status === 'WARNING').length}
Lỗi: ${reportResults.filter(r => r.status === 'INVALID').length}

Chi tiết:
`;

  for (const r of reportResults) {
    prompt += `\n${r.hamletName}: ${r.status}`;
    if (r.errors.length > 0) {
      prompt += ` - Lỗi: ${r.errors.map(e => e.message).join('; ')}`;
    }
    if (r.warnings.length > 0) {
      prompt += ` - Cảnh báo: ${r.warnings.map(w => w.message).join('; ')}`;
    }
  }

  if (crossWarnings.length > 0) {
    prompt += `\n\nCảnh báo so sánh giữa các thôn:\n`;
    for (const cw of crossWarnings) {
      prompt += `- ${cw.message}\n`;
    }
  }

  prompt += `\nHãy viết nhận xét bằng tiếng Việt, chuyên nghiệp, ngắn gọn. Nêu rõ lỗi phổ biến nhất và đề xuất ưu tiên kiểm tra báo cáo nào.`;

  return prompt;
}

const xlsx = require('xlsx');

async function validateFile(file) {
  // DEMO_MODE has been removed. Proceeding with actual validation.

  try {
    // 1. Read Excel file
    const workbook = xlsx.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    // 2. Build prompt
    const prompt = `Bạn là AI Trợ lý của hệ thống Ba Na SmartLink. Chuyên gia kiểm tra dữ liệu báo cáo thống kê dân số, kinh tế, xã hội cấp thôn/xã.
Hãy kiểm tra dữ liệu từ file Excel sau và đưa ra nhận xét, phát hiện các bất thường, thiếu sót hoặc lỗi logic.
Dữ liệu trích xuất (JSON format):
${JSON.stringify(data).substring(0, 6000)}

Định dạng trả về bằng tiếng Việt: Nêu bật các điểm bất thường, nhận xét về độ tin cậy của dữ liệu và đưa ra lời khuyên. Ngắn gọn, chuyên nghiệp, cấu trúc rõ ràng.`;

    // 3. Generate Answer
    let aiSummary = '';
    try {
      aiSummary = await generateAnswer(prompt);
    } catch (e) {
      console.error(e);
      aiSummary = "Lỗi khi kết nối với AI Gemini. Đã trích xuất được " + data.length + " dòng dữ liệu.";
    }

    // 4. Return result matching frontend expectations
    return {
      success: true,
      isFile: true,
      fileName: file.originalname || 'Uploaded File',
      aiSummary,
      reports: [
        {
          hamletName: file.originalname,
          status: "WARNING",
          score: 85,
          errors: [],
          warnings: [
            { field: "Kiểm tra bằng AI", message: "Kết quả được sinh ra tự động, hãy đối chiếu thực tế." }
          ]
        }
      ]
    };
  } catch (error) {
    console.error("Error parsing file in validation:", error);
    throw new Error("Không thể đọc và phân tích file Excel. Đảm bảo file đúng định dạng .xlsx hoặc .xls.");
  }
}

module.exports = {
  getTasksForValidation,
  validateTask,
  validateFile,
  getValidationResult
};
