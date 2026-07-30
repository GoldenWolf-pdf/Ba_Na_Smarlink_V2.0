require('dotenv').config();
const { generateAnswer } = require('./module/AI/chatbot/gemini.js');

async function test() {
  try {
    console.log("Using API Key:", process.env.GEMINI_API_KEY ? "EXISTS" : "MISSING");
    const res = await generateAnswer("Hello, can you hear me?");
    console.log("Success:", res);
  } catch (err) {
    console.error("Error Status:", err.status);
    console.error("Error Message:", err.message);
    console.error("Full Error:", err);
  }
}

test();
