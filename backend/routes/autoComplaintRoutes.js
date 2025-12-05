const express = require("express");
const { generateComplaint } = require("../controllers/autoComplaintController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/generate", authMiddleware(), generateComplaint);

module.exports = router;
