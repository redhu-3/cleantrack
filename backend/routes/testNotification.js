const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");
const { sendNotification } = require("../utils/socket");

router.post("/", authMiddleware(["admin", "user"]), async (req, res) => {
  try {
    const notification = await Notification.create({
      recipient: req.user.id,
      sender: req.user.id,
      message: "🔥 Real-time test notification",
    });

    // ✅ THIS WAS MISSING IN YOUR PROJECT
    sendNotification(req.user.id, {
      _id: notification._id,
      message: notification.message,
      createdAt: notification.createdAt,
    });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

module.exports = router;
