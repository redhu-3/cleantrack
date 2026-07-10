
const express = require("express");
const router = express.Router();
const multer = require("multer");
const authMiddleware = require("../middleware/authMiddleware");
const {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaintStatus,
  checkDuplicateComplaint,
  supportComplaint,
} = require("../controllers/complaintController");


const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/", authMiddleware(["user"]), upload.single("image"), createComplaint);

router.get("/my", authMiddleware(["user"]), getMyComplaints);

router.get("/", authMiddleware(["admin"]), getAllComplaints);

router.put("/:id/status", authMiddleware(["admin"]), updateComplaintStatus);

router.post("/check-duplicate", authMiddleware(["user"]), checkDuplicateComplaint);

router.post("/:id/support", authMiddleware(["user"]), supportComplaint);

module.exports = router;
