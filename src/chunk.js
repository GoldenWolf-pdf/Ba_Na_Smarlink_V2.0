const config = require('../config');

/**
 * Splits a text into fixed-size chunks with a specified overlap.
 * @param {string} text - The input text to chunk.
 * @param {number} size - The maximum character size of each chunk.
 * @param {number} overlap - The character overlap between consecutive chunks.
 * @returns {string[]} An array of text chunks.
 */
function splitText(text, size = config.CHUNK_SIZE, overlap = config.CHUNK_OVERLAP) {
  if (text.length <= size) {
    return [text];
  }

  const chunks = [];
  let start = 0;
  
  while (start < text.length) {
    const end = Math.min(start + size, text.length);
    chunks.push(text.slice(start, end));
    
    if (end === text.length) {
      break;
    }
    
    start = end - overlap;
    
    // Safety check to prevent infinite loops if overlap is configured incorrectly
    if (start >= end) {
      start = end;
    }
  }
  
  return chunks;
}

/**
 * Process a list of records and split them if they exceed the chunk size.
 * @param {Array<{text: string, source: object}>} records - Extracted raw records.
 * @returns {Array<{text: string, source: object}>} Array of chunk objects.
 */
function chunkRecords(records) {
  const result = [];
  
  for (const record of records) {
    const chunks = splitText(record.text, config.CHUNK_SIZE, config.CHUNK_OVERLAP);
    chunks.forEach((chunkText, index) => {
      // Create a shallow copy of source, optionally adding details about the chunk index if split
      const updatedSource = { 
        ...record.source,
        chunk_index: chunks.length > 1 ? index + 1 : undefined
      };
      
      result.push({
        text: chunkText,
        source: updatedSource
      });
    });
  }
  
  return result;
}

module.exports = {
  splitText,
  chunkRecords
};
