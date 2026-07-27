const docx = require('docx');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const ExcelJS = require('exceljs');

async function exportDocx(reportJson) {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, BorderStyle } = docx;

  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          text: "UBND XÃ BA NA — HUYỆN HOÀ VANG — TP. ĐÀ NẴNG",
          heading: HeadingLevel.HEADING_3,
        }),
        new Paragraph({
          text: reportJson.title,
          heading: HeadingLevel.HEADING_1,
        }),
        new Paragraph({
          text: `Ngày lập: ${reportJson.date} | Được tạo bởi AI SmartLink`,
          spacing: { after: 400 },
        }),
        new Paragraph({
          text: "Tóm tắt AI",
          heading: HeadingLevel.HEADING_2,
        }),
        new Paragraph({
          text: reportJson.aiSummary.replace(/\*\*/g, ""), // Remove bold markdown for docx simplicty
          spacing: { after: 400 },
        }),
        new Paragraph({
          text: "Thống kê Dữ liệu",
          heading: HeadingLevel.HEADING_2,
        }),
        new Table({
          rows: [
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph("Chỉ số")] }),
                new TableCell({ children: [new Paragraph("Kỳ trước")] }),
                new TableCell({ children: [new Paragraph("Kỳ này")] }),
                new TableCell({ children: [new Paragraph("Biến động")] }),
              ],
            }),
            ...reportJson.statistics.map(stat => 
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph(stat.label)] }),
                  new TableCell({ children: [new Paragraph(stat.prev)] }),
                  new TableCell({ children: [new Paragraph(stat.curr)] }),
                  new TableCell({ children: [new Paragraph(stat.change)] }),
                ],
              })
            )
          ],
        }),
      ],
    }],
  });

  return await Packer.toBuffer(doc);
}

async function exportPdf(reportJson) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 size
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  let y = 800;
  
  page.drawText("UBND XA BA NA", { x: 50, y, size: 12, font });
  y -= 30;
  
  page.drawText(reportJson.title.replace(/Đ/g, 'D'), { x: 50, y, size: 18, font: boldFont });
  y -= 20;
  
  page.drawText(`Ngay lap: ${reportJson.date}`, { x: 50, y, size: 10, font });
  y -= 40;
  
  page.drawText("Tom tat AI:", { x: 50, y, size: 14, font: boldFont });
  y -= 20;

  // Simple word wrap
  const words = reportJson.aiSummary.replace(/\*\*/g, "").replace(/đ/g, 'd').replace(/Đ/g, 'D').split(' ');
  let line = '';
  for (const word of words) {
    if (line.length + word.length > 80) {
      page.drawText(line, { x: 50, y, size: 12, font });
      y -= 15;
      line = '';
    }
    line += word + ' ';
  }
  page.drawText(line, { x: 50, y, size: 12, font });
  y -= 40;

  page.drawText("Thong ke Du lieu:", { x: 50, y, size: 14, font: boldFont });
  y -= 20;

  for (const stat of reportJson.statistics) {
    const text = `${stat.label.replace(/đ/g, 'd').replace(/Đ/g, 'D')}: ${stat.curr} (Bien dong: ${stat.change})`;
    page.drawText(text, { x: 50, y, size: 12, font });
    y -= 15;
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

async function exportExcel(reportJson) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Báo cáo');

  worksheet.addRow(['UBND XÃ BA NA — HUYỆN HOÀ VANG — TP. ĐÀ NẴNG']);
  worksheet.addRow([reportJson.title]);
  worksheet.addRow([`Ngày lập: ${reportJson.date} | Được tạo bởi AI SmartLink`]);
  worksheet.addRow([]);
  
  worksheet.addRow(['TÓM TẮT AI']);
  worksheet.addRow([reportJson.aiSummary.replace(/\*\*/g, "")]);
  worksheet.addRow([]);

  worksheet.addRow(['THỐNG KÊ DỮ LIỆU']);
  worksheet.addRow(['Chỉ số', 'Kỳ trước', 'Kỳ này', 'Biến động']);
  
  for (const stat of reportJson.statistics) {
    worksheet.addRow([stat.label, stat.prev, stat.curr, stat.change]);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

module.exports = {
  exportDocx,
  exportPdf,
  exportExcel
};
