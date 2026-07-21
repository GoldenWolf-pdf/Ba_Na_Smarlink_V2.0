const fs = require('fs');
const xlsx = require('xlsx');
const pdf = require('pdf-parse');

/**
 * Extracts data from Excel rows.
 * @param {string} filePath - Local path to the file.
 * @param {string} originalName - Original uploaded filename.
 * @returns {Array<{text: string, source: {file: string, sheet: string, row: number}}>}
 */
function extractExcel(filePath, originalName) {
  const workbook = xlsx.readFile(filePath);
  const records = [];

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    // Use header: 1 to get raw arrays of arrays, preserving row structures
    const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: false });
    
    if (rows.length === 0) continue;

    // The first row is the header row
    const headers = rows[0].map(h => String(h || '').trim());

    // Iterate data rows (starting from row index 1)
    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      const parts = [];
      const colLimit = Math.max(headers.length, row.length);

      for (let c = 0; c < colLimit; c++) {
        const colHeader = headers[c] || `Column_${c + 1}`;
        const cellValue = String(row[c] !== undefined ? row[c] : '').trim();
        
        if (cellValue !== '') {
          parts.push(`${colHeader}: ${cellValue}`);
        }
      }

      if (parts.length > 0) {
        records.push({
          text: parts.join(' | '),
          source: {
            file: originalName,
            sheet: sheetName,
            row: r + 1 // Row 1 is header, data rows start at row 2
          }
        });
      }
    }
  }

  return records;
}

/**
 * Extracts data from PDF pages.
 * @param {string} filePath - Local path to the file.
 * @param {string} originalName - Original uploaded filename.
 * @returns {Promise<Array<{text: string, source: {file: string, page: number}}>>}
 */
async function extractPdf(filePath, originalName) {
  const dataBuffer = fs.readFileSync(filePath);
  const pages = [];
  let pageCounter = 0;

  const options = {
    pagerender: async function(pageData) {
      pageCounter++;
      const textContent = await pageData.getTextContent();
      const pageText = textContent.items
        .map(item => item.str)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (pageText !== '') {
        pages.push({
          text: pageText,
          source: {
            file: originalName,
            page: pageData.pageNumber || pageCounter
          }
        });
      }
      return pageText;
    }
  };

  await pdf(dataBuffer, options);
  return pages;
}

module.exports = {
  extractExcel,
  extractPdf
};
