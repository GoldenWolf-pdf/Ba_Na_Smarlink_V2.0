const fs = require('fs');
const path = require('path');
const config = require('../config');

// Ensure the directory for the vector store exists
function ensureDirExists(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Loads vectors from vectors.json. Returns empty array if file does not exist.
 * @returns {Array<{text: string, embedding: number[], source: object}>}
 */
function loadStore() {
  try {
    if (!fs.existsSync(config.VECTOR_STORE_PATH)) {
      return [];
    }
    const data = fs.readFileSync(config.VECTOR_STORE_PATH, 'utf-8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error("Error reading vector store file:", err);
    return [];
  }
}

/**
 * Writes vector array to vectors.json.
 * @param {Array} data - Array of vector objects.
 */
function saveStore(data) {
  try {
    ensureDirExists(config.VECTOR_STORE_PATH);
    fs.writeFileSync(config.VECTOR_STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error("Error writing to vector store file:", err);
    throw err;
  }
}

/**
 * Computes the cosine similarity of two vectors.
 * @param {number[]} vecA
 * @param {number[]} vecB
 * @returns {number} similarity value between -1.0 and 1.0.
 */
function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) {
    return 0;
  }
  let dotProduct = 0.0;
  let normA = 0.0;
  let normB = 0.0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Calculates a simple keyword match score (counts occurrences of query words in chunk).
 * @param {string} chunkText - Text content of the chunk.
 * @param {string} queryText - The user's query.
 * @returns {number} Matches count.
 */
function getKeywordScore(chunkText, queryText) {
  if (!queryText || !chunkText) return 0;
  
  // Clean punctuation and lower-case text split by whitespace
  const clean = (text) => text.toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 1); // Avoid matching tiny single letters/digits
    
  const queryWords = clean(queryText);
  if (queryWords.length === 0) return 0;
  
  const chunkWords = clean(chunkText);
  let score = 0;
  
  // Count how many times query words appear in chunk
  for (const qWord of queryWords) {
    for (const cWord of chunkWords) {
      if (cWord === qWord) {
        score++;
      }
    }
  }
  
  return score;
}

/**
 * Searches the vector store for top-K matches using a hybrid score.
 * @param {number[]} queryEmbedding - The embedding vector of the query.
 * @param {string} queryText - The raw query text.
 * @param {number} topK - Number of results to return.
 * @returns {Array<{text: string, source: object, score: number}>} Ranked search results.
 */
function search(queryEmbedding, queryText, topK = config.TOP_K) {
  const store = loadStore();
  if (store.length === 0) {
    return [];
  }
  
  const scoredResults = store.map(item => {
    const cosScore = cosineSimilarity(queryEmbedding, item.embedding);
    const keywordScore = getKeywordScore(item.text, queryText);
    const hybridScore = cosScore + keywordScore;
    
    return {
      text: item.text,
      source: item.source,
      score: hybridScore
    };
  });
  
  // Sort descending by score
  scoredResults.sort((a, b) => b.score - a.score);
  
  // Return top K results
  return scoredResults.slice(0, topK);
}

/**
 * Deletes all vectors from the store.
 */
function resetStore() {
  saveStore([]);
}

module.exports = {
  loadStore,
  saveStore,
  cosineSimilarity,
  getKeywordScore,
  search,
  resetStore
};
