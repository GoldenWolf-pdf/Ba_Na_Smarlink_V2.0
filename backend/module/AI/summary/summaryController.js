const { generateSummary } = require('../../../services/ai/summary.service');
const { exportDocx, exportPdf, exportExcel } = require('../../../services/ai/export.service');
const storageService = require('../../../services/storage.service');
const prisma = require('../../../config/prisma');

async function generate(req, res) {
  try {
    const { reportType, dateRange, scope } = req.body;
    const reportJson = await generateSummary({ reportType, dateRange, scope });
    res.json(reportJson);
  } catch (error) {
    console.error("Lỗi generate summary:", error);
    res.status(500).json({ error: "Lỗi tạo báo cáo tổng hợp." });
  }
}

async function exportSummary(req, res) {
  try {
    const { reportJson, format } = req.body;
    const userId = req.user.id;

    let buffer;
    let mimeType;
    let ext;

    if (format === 'docx') {
      buffer = await exportDocx(reportJson);
      mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      ext = 'docx';
    } else if (format === 'pdf') {
      buffer = await exportPdf(reportJson);
      mimeType = 'application/pdf';
      ext = 'pdf';
    } else if (format === 'xlsx') {
      buffer = await exportExcel(reportJson);
      mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      ext = 'xlsx';
    } else {
      return res.status(400).json({ error: 'Định dạng không hợp lệ' });
    }

    const fileName = `Bao_cao_${format.toUpperCase()}_${Date.now()}.${ext}`;
    
    const fileObj = {
      buffer,
      originalname: fileName,
      mimetype: mimeType,
      size: buffer.length
    };

    // Upload using StorageService, prefix: exports
    const result = await storageService.uploadFile(fileObj, 'exports');

    const history = await prisma.reportHistory.create({
      data: {
        title: reportJson.title,
        type: `${reportJson.dateRange.from} to ${reportJson.dateRange.to}`,
        createdBy: userId,
        storageKey: result.storageKey,
        summary: reportJson.aiSummary,
        reportData: reportJson
      }
    });

    res.json({ success: true, fileUrl: `/${result.storageKey}`, historyId: history.id });
  } catch (error) {
    console.error("Lỗi export summary:", error);
    res.status(500).json({ error: "Lỗi xuất file báo cáo." });
  }
}

async function getHistory(req, res) {
  try {
    const history = await prisma.reportHistory.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { fullName: true } }
      }
    });
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: "Lỗi lấy lịch sử báo cáo." });
  }
}

module.exports = {
  generate,
  exportSummary,
  getHistory
};
