const express = require("express");
const router = express.Router();
const multer = require("multer");
const authMiddleware = require("../middleware/authMiddleware");
const { analyzeImage } = require("../controllers/aiController");

const storage = multer.memoryStorage();
const upload = multer({ storage });

// POST /api/ai/analyze-image
router.post("/analyze-image", authMiddleware(["user", "admin"]), upload.single("image"), analyzeImage);

module.exports = router;
