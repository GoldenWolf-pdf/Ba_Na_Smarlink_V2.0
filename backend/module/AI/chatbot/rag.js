const path = require('path');
const extract = require('./extract');
const chunk = require('./chunk');
const gemini = require('./gemini');
const store = require('./store');
const config = require('./config');
const storageService = require('../../../services/storage.service');

/**
 * Ingests an Excel or PDF file, parses it, chunks the content, embeds it, and appends it to the vector store.
 * @param {string} storageKey - The Cloudflare R2 storage key.
 * @param {string} originalName - Original uploaded filename.
 * @returns {Promise<{file: string, chunks: number}>} Metadata about the ingestion.
 */
async function ingestFile(storageKey, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  let rawRecords = [];

  const buffer = await storageService.getFileBuffer(storageKey);

  // Step 1: Extraction
  if (ext === '.xlsx' || ext === '.xls') {
    rawRecords = extract.extractExcel(buffer, originalName);
  } else if (ext === '.pdf') {
    rawRecords = await extract.extractPdf(buffer, originalName);
  } else {
    throw new Error("Chỉ chấp nhận file Excel (.xlsx, .xls) hoặc PDF (.pdf).");
  }

  if (rawRecords.length === 0) {
    return { file: originalName, chunks: 0 };
  }

  // Step 2: Chunking
  const chunks = chunk.chunkRecords(rawRecords);
  if (chunks.length === 0) {
    return { file: originalName, chunks: 0 };
  }

  // Step 3: Embedding (taskType "RETRIEVAL_DOCUMENT")
  const textsToEmbed = chunks.map(c => c.text);
  const embeddings = await gemini.embedBatch(textsToEmbed, 'RETRIEVAL_DOCUMENT');

  // Step 4: Vector store update (Append new records)
  const existingStore = store.loadStore();

  chunks.forEach((c, index) => {
    existingStore.push({
      text: c.text,
      embedding: embeddings[index],
      source: c.source
    });
  });

  store.saveStore(existingStore);

  return {
    file: originalName,
    chunks: chunks.length
  };
}

/**
 * Handles the QA RAG query process.
 * @param {string} question - The query string.
 * @returns {Promise<{answer: string, sources: Array<{file: string, page?: number, sheet?: string, row?: number, score: number}>}>}
 */
async function askQuestion(question) {
  const existingStore = store.loadStore();
  if (existingStore.length === 0) {
    // Fallback to normal Gemini query if no file is explicitly uploaded
    const prompt = `Bạn là AI Trợ lý thông minh của Ba Na SmartLink. Hãy trả lời thân thiện câu hỏi sau của người dùng (Nếu hỏi về dữ liệu mà bạn chưa có, hãy nhắc người dùng tải tài liệu lên).\n\nCâu hỏi: "${question}"`;
    const answer = await gemini.generateAnswer(prompt);
    return {
      answer: answer,
      sources: []
    };
  }

  // Step 1: Embedding query (taskType "RETRIEVAL_QUERY")
  const queryEmbedding = await gemini.embedQuery(question);

  // Step 2: Similarity search (Hybrid: Cosine similarity + keyword score)
  const searchResults = store.search(queryEmbedding, question, config.TOP_K);
  if (searchResults.length === 0) {
    const prompt = `Bạn là AI Trợ lý thông minh của Ba Na SmartLink. Hãy trả lời thân thiện câu hỏi sau của người dùng (Nếu hỏi về dữ liệu mà bạn chưa có, hãy nhắc người dùng tải tài liệu lên).\n\nCâu hỏi: "${question}"`;
    const answer = await gemini.generateAnswer(prompt);
    return {
      answer: answer,
      sources: []
    };
  }

  // Step 3: Build Prompt (Strict constraints to answer only from context)
  const contextString = searchResults.map((result, idx) => {
    const src = result.source;
    const sourceLabel = src.sheet
      ? `Excel File: ${src.file}, Sheet: ${src.sheet}, Row: ${src.row}`
      : `PDF File: ${src.file}, Page: ${src.page}`;
    return `[Context Chunk #${idx + 1}] (Nguồn: ${sourceLabel})\n${result.text}`;
  }).join('\n\n');

  const prompt = `Bạn là một trợ lý thông minh và trung thực. Hãy trả lời câu hỏi của người dùng dựa duy nhất vào phần CONTEXT được cung cấp dưới đây.

Các quy tắc nghiêm ngặt:
1. Bạn CHỈ được phép trả lời câu hỏi dựa trên các thông tin có trong phần CONTEXT.
2. Tuyệt đối không suy diễn, không đoán mò và không sử dụng kiến thức bên ngoài CONTEXT.
3. Nếu phần CONTEXT không chứa đủ thông tin để trả lời câu hỏi, hoặc thông tin không rõ ràng để khẳng định câu trả lời, bạn BẮT BUỘC phải trả lời chính xác từ khóa sau đây và không thêm từ gì khác: KHÔNG TÌM THẤY
4. Nếu tìm thấy câu trả lời, hãy trình bày rõ ràng, chi tiết, trung thực dựa theo CONTEXT.

CONTEXT:
${contextString}

CÂU HỎI: ${question}

TRẢ LỜI:`;

  // Step 4: Generation
  const answer = await gemini.generateAnswer(prompt);

  // Step 5: Format sources
  const sources = searchResults.map(res => ({
    ...res.source,
    score: res.score
  }));

  return {
    answer: answer.trim(),
    sources: sources
  };
}

module.exports = {
  ingestFile,
  askQuestion
};
