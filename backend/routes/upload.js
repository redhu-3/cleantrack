
const express = require("express");
const router = express.Router();
const multer = require("multer");
const { testUpload } = require("../controllers/uploadController");


const upload = multer({ storage: multer.memoryStorage() });

router.post("/test-upload", upload.single("image"), testUpload);

module.exports = router;
