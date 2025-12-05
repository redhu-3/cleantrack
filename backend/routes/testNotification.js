const express = require("express");
const router = express.Router();
const { sendNotification } = require("../utils/socket");

router.post("/notify", (req, res) => {
  try {
    const { userId, message } = req.body;
    sendNotification(userId, {
      title: "Test Notification",
      message,
    });
    res.json({ success: true, message: "Notification sent (check frontend console)" });
  } catch (error) {
    console.error("❌ Error sending notification:", error);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
