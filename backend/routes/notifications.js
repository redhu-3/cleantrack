// const express = require("express");
// const router = express.Router();
// const Notification = require("../models/Notification");
// const authMiddleware = require("../middleware/authMiddleware");

// // Fetch all notifications for the logged-in user (works for admin or user)
// router.get("/", authMiddleware(["admin", "user"]), async (req, res) => {
//   try {
//     const notifications = await Notification.find({ recipient: req.user.id })
//       .populate("sender", "name email")
//       .sort({ createdAt: -1 });

//     res.json(notifications);
//   } catch (error) {
//     console.error("Error fetching notifications:", error);
//     res.status(500).json({ message: "Error fetching notifications" });
//   }
// });

// module.exports = router;


const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");

/**
 * GET all notifications for logged-in user
 */
router.get("/", authMiddleware(["admin", "user"]), async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user.id,
    })
      .populate("sender", "name email")
      .sort({ createdAt: -1 });

    res.json(notifications);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ message: "Error fetching notifications" });
  }
});

/**
 * MARK ALL AS READ
 */
router.put("/mark-all-read", authMiddleware(["admin", "user"]), async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id, isRead: false },
      { $set: { isRead: true } }
    );

    res.json({ success: true });
  } catch (error) {
    console.error("Error marking notifications as read:", error);
    res.status(500).json({ message: "Failed to mark notifications as read" });
  }
});

module.exports = router;
