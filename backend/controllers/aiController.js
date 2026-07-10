const { GoogleGenerativeAI } = require("@google/generative-ai");

// Validate image helper
const validateImage = (file) => {
  const validMimeTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!validMimeTypes.includes(file.mimetype)) {
    return { valid: false, error: "Invalid file type. Only JPEG, PNG, and WEBP are supported." };
  }
  
  // 5MB limit
  const MAX_SIZE = 5 * 1024 * 1024;
  if (file.size > MAX_SIZE) {
    return { valid: false, error: "File is too large. Maximum size is 5MB." };
  }
  
  return { valid: true };
};

const analyzeImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image provided for analysis." });
    }

    const validation = validateImage(req.file);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are an expert civic issue analyst. Analyze this image and categorize the civic issue shown.
      You must respond ONLY with a valid JSON object matching the exact format below, with no markdown formatting, no backticks, and no extra text.
      
      {
        "category": "",
        "severity": "",
        "confidence": 0,
        "department": "",
        "suggestedTitle": "",
        "suggestedDescription": "",
        "reason": ""
      }
      
      Rules for fields:
      - category: MUST be one of: "Garbage", "Road", "Water", "Electricity", "Drainage", "Others".
      - severity: MUST be one of: "Low", "Medium", "High", "Critical".
      - confidence: Integer between 0 and 100 representing how confident you are in this analysis.
      - department: The municipal department responsible (e.g., "Sanitation", "Public Works", "Water Board").
      - suggestedTitle: A short, clear title for the issue.
      - suggestedDescription: A polite, formal, brief description suitable for a municipal report.
      - reason: A short explanation (1-2 sentences) of why you chose this category and severity.
    `;

    const imageParts = [
      {
        inlineData: {
          data: req.file.buffer.toString("base64"),
          mimeType: req.file.mimetype,
        },
      },
    ];

    const result = await model.generateContent([prompt, ...imageParts]);
    const responseText = result.response.text();
    
    // Clean up potential markdown formatting if Gemini still includes it despite instructions
    const cleanedText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
    
    let parsedData;
    try {
      parsedData = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error("Failed to parse Gemini response as JSON:", cleanedText);
      return res.status(500).json({ error: "AI response was not valid JSON." });
    }

    // Validate required fields
    const requiredFields = ["category", "severity", "confidence", "department", "suggestedTitle", "suggestedDescription", "reason"];
    for (const field of requiredFields) {
      if (parsedData[field] === undefined) {
        return res.status(500).json({ error: `AI response missing required field: ${field}` });
      }
    }

    res.status(200).json(parsedData);
  } catch (error) {
    console.error("❌ Error in AI image analysis:", error);
    res.status(500).json({
      error: "Failed to analyze image",
      details: error.message || "Unknown error",
    });
  }
};

module.exports = { analyzeImage };
