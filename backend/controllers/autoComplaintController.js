// backend/controllers/autoComplaintController.js
const OpenAI = require("openai");
const dotenv = require("dotenv");
dotenv.config();

const client = new OpenAI({
  baseURL: "https://router.huggingface.co/v1",
  apiKey: process.env.HF_API_KEY,
});

const generateComplaint = async (req, res) => {
  try {
    const { userInput } = req.body;

    if (!userInput || typeof userInput !== "object") {
      return res.status(400).json({ error: "Invalid or missing userInput" });
    }

    const { category, location } = userInput;

    if (!category || !location) {
      return res.status(400).json({ error: "Both category and location are required" });
    }

    const prompt = `Write a clear, formal civic complaint about a ${category} issue occurring at ${location}. 
    The tone should be polite, factual, and suitable for submission to a municipal authority.`;

    const completion = await client.chat.completions.create({
      model: "deepseek-ai/DeepSeek-V3.2-Exp",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    // ✅ Safely extract generated content
    const aiResponse =
      completion?.choices?.[0]?.message?.content ||
      completion?.choices?.[0]?.text ||
      "Unable to generate complaint at this time.";

    res.status(200).json({ complaint: aiResponse.trim() });
  } catch (error) {
    console.error("❌ Error generating complaint:", error.message || error);
    res.status(500).json({
      error: "Failed to generate complaint",
      details: error.message || "Unknown error",
    });
  }
};

module.exports = { generateComplaint };
