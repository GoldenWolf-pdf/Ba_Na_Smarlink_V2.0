const path = require('path');

module.exports = {
  EMBEDDING_MODEL: 'gemini-embedding-001',
  GENERATION_MODEL: 'gemini-3.1-flash-lite',
  VECTOR_STORE_PATH: path.join(__dirname, 'store', 'vectors.json'),
  CHUNK_SIZE: 1800,
  CHUNK_OVERLAP: 160,
  BATCH_SIZE: 80,
  TOP_K: 8
};
