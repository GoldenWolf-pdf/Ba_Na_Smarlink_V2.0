const { GoogleGenAI } = require('@google/genai');
const config = require('./config');

// Retrieve API key from environment variables
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error("Missing GEMINI_API_KEY environment variable. Please check your .env file.");
}

// Initialize the Google Gen AI client
const ai = new GoogleGenAI({ apiKey });

/**
 * Generates embeddings for an array of strings in batches.
 * @param {string[]} texts - Array of text segments.
 * @param {string} taskType - Purpose of embedding ("RETRIEVAL_DOCUMENT" or "RETRIEVAL_QUERY").
 * @returns {Promise<number[][]>} Array of embedding vector arrays.
 */
async function embedBatch(texts, taskType) {
  if (!Array.isArray(texts)) {
    texts = [texts];
  }

  const allEmbeddings = [];

  for (let i = 0; i < texts.length; i += config.BATCH_SIZE) {
    const batch = texts.slice(i, i + config.BATCH_SIZE);
    
    try {
      const response = await ai.models.embedContent({
        model: config.EMBEDDING_MODEL,
        contents: batch,
        config: {
          taskType: taskType,
          task_type: taskType // Include both for SDK compatibility
        }
      });

      if (response && response.embeddings) {
        response.embeddings.forEach(emb => {
          if (emb && emb.values) {
            allEmbeddings.push(emb.values);
          } else {
            throw new Error("Invalid embedding response object structure.");
          }
        });
      } else {
        throw new Error("Empty embedding results from Gemini API.");
      }
    } catch (err) {
      console.error(`Error in embedBatch for range [${i} to ${i + batch.length}]:`, err);
      throw err;
    }
  }

  return allEmbeddings;
}

/**
 * Helper to embed a single query text.
 * @param {string} queryText - The user query.
 * @returns {Promise<number[]>} The vector embedding for the query.
 */
async function embedQuery(queryText) {
  const embeddings = await embedBatch([queryText], 'RETRIEVAL_QUERY');
  return embeddings[0];
}

/**
 * Calls Gemini to generate text based on the provided prompt.
 * @param {string} prompt - The assembled prompt.
 * @returns {Promise<string>} The generated text.
 */
async function generateAnswer(prompt) {
  try {
    const response = await ai.models.generateContent({
      model: config.GENERATION_MODEL,
      contents: prompt,
      config: {
        temperature: 0
      }
    });

    if (!response) {
      throw new Error("No response returned from generateContent.");
    }

    const text = typeof response.text === 'function' ? response.text() : response.text;
    return text || '';
  } catch (err) {
    console.error("Error in generateAnswer:", err);
    throw err;
  }
}

async function generateJSON(prompt, responseSchema) {
  try {
    const response = await ai.models.generateContent({
      model: config.GENERATION_MODEL,
      contents: prompt,
      config: {
        temperature: 0,
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    if (!response) {
      throw new Error("No response returned from generateContent.");
    }

    const text = typeof response.text === 'function' ? response.text() : response.text;
    return JSON.parse(text || '{}');
  } catch (err) {
    console.error("Error in generateJSON:", err);
    throw err;
  }
}

module.exports = {
  embedBatch,
  embedQuery,
  generateAnswer,
  generateJSON
};
