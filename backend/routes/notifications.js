
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getNotifications,
  markAllRead,
  markSingleRead,
} = require("../controllers/notificationController");

router.get("/", authMiddleware(["admin", "user"]), getNotifications);

router.put("/mark-all-read", authMiddleware(["admin", "user"]), markAllRead);

router.put("/mark-read", authMiddleware(["admin", "user"]), markAllRead);

router.put("/:id/read", authMiddleware(["admin", "user"]), markSingleRead);

module.exports = router;
