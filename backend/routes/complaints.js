// backend/routes/complaints.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");
const Complaint = require("../models/Complaint");
const Notification = require("../models/Notification"); // ✅ NEW
const User = require("../models/User"); // ✅ to find admin users
const authMiddleware = require("../middleware/authMiddleware");
const { sendNotification } = require("../utils/socket"); // ✅ socket notifications

// Multer setup (store file in memory for Cloudinary)
const storage = multer.memoryStorage();
const upload = multer({ storage });

/**
 * @route   POST /api/complaints
 * @desc    Create a new complaint
 * @access  Private (user only)
 */
router.post("/", authMiddleware(["user"]), upload.single("image"), async (req, res) => {
  try {
    const { title, category, priority, description, address, location } = req.body;
    const parsedLocation = typeof location === "string" ? JSON.parse(location) : location;

    async function saveComplaint(imgUrl) {
      const complaint = new Complaint({
        title,
        category,
        priority,
        description,
        address,
        location: parsedLocation,
        imageUrl: imgUrl,
        user: req.user.id,
      });

      const saved = await complaint.save();

      // ✅ Create notification for all admins
      const admins = await User.find({ role: "admin" });
      const notifications = admins.map((admin) => ({
        recipient: admin._id,
        sender: req.user.id,
        type: "new_complaint",
        title: "New Complaint Submitted",
        message: `A new complaint titled "${title}" has been submitted.`,
        link: `/admin/complaints/${saved._id}`,
      }));
      await Notification.insertMany(notifications);

      // ✅ Real-time push to connected admins
      admins.forEach((admin) => {
        sendNotification(admin._id.toString(), {
          title: "New Complaint Submitted",
          message: `A new complaint titled "${title}" has been submitted.`,
          complaintId: saved._id,
          timestamp: new Date(),
        });
      });

      return res.status(201).json(saved);
    }

    if (req.file) {
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: "complaints" },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );
        streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
      });

      return await saveComplaint(result.secure_url);
    }

    return await saveComplaint(null);
  } catch (err) {
    console.error("❌ Error creating complaint:", err);
    res.status(500).json({ message: "Error creating complaint", error: err.message });
  }
});

/**
 * @route   GET /api/complaints/my
 * @desc    Get logged-in user's complaints
 * @access  Private (user only)
 */
router.get("/my", authMiddleware(["user"]), async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    console.error("❌ Error fetching user complaints:", err);
    res.status(500).json({ message: "Error fetching complaints", error: err.message });
  }
});

/**
 * @route   GET /api/complaints
 * @desc    Get all complaints (Admin only)
 * @access  Private (admin only)
 */
router.get("/", authMiddleware(["admin"]), async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (err) {
    console.error("❌ Error fetching all complaints:", err);
    res.status(500).json({ message: "Error fetching complaints", error: err.message });
  }
});

/**
 * @route   PUT /api/complaints/:id/status
 * @desc    Update complaint status (Admin only)
 * @access  Private (admin only)
 */
router.put("/:id/status", authMiddleware(["admin"]), async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Pending", "In Progress", "Resolved"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const updatedComplaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate("user", "name email");

    if (!updatedComplaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    // ✅ Create a notification for the user
    const userNotification = new Notification({
      recipient: updatedComplaint.user._id,
      sender: req.user.id,
      type: "status_update",
      title: "Complaint Status Updated",
      message: `Your complaint "${updatedComplaint.title}" is now marked as "${updatedComplaint.status}".`,
      link: `/complaints/${updatedComplaint._id}`,
    });
    await userNotification.save();

    // ✅ Real-time push to the user
    sendNotification(updatedComplaint.user._id.toString(), {
      title: "Complaint Status Updated",
      message: `Your complaint "${updatedComplaint.title}" is now marked as "${updatedComplaint.status}".`,
      complaintId: updatedComplaint._id,
      status: updatedComplaint.status,
      timestamp: new Date(),
    });

    res.json(updatedComplaint);
  } catch (err) {
    console.error("❌ Error updating complaint status:", err);
    res.status(500).json({ message: "Error updating status", error: err.message });
  }
});

module.exports = router;
