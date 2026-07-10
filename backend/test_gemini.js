const fs = require('fs');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
async function run() {
  try {
    const pngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==";
    const imageParts = [
      {
        inlineData: {
          data: pngBase64,
          mimeType: 'image/png'
        }
      }
    ];
    const prompt = `You are an expert civic issue analyst. Analyze this image and categorize the civic issue shown.
You must respond ONLY with a valid JSON object matching the exact format below, with no markdown formatting, no backticks, and no extra text.
{
  "category": "Garbage",
  "severity": "High",
  "confidence": 95,
  "department": "Sanitation",
  "suggestedTitle": "Overflowing bin",
  "suggestedDescription": "The bin is overflowing",
  "reason": "There is a lot of garbage"
}`;
    const result = await model.generateContent([prompt, ...imageParts]);
    const responseText = result.response.text();
    console.log("RAW RESPONSE:\\n" + responseText);
  } catch (e) {
    console.error('API Error:', e.message);
  }
}
run();
