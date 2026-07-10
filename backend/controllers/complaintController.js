
const Complaint = require("../models/Complaint");
const Notification = require("../models/Notification");
const User = require("../models/User");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");
const { sendNotification } = require("../utils/socket");
const { checkDuplicate, generateEmbedding, getRichText } = require("../services/duplicateService");


exports.createComplaint = async (req, res) => {
  try {
    const { title, category, priority, description, address, location, aiAnalysis } = req.body;
    const parsedLocation = typeof location === "string" ? JSON.parse(location) : location;
    const parsedAiAnalysis = typeof aiAnalysis === "string" ? JSON.parse(aiAnalysis) : aiAnalysis;

    async function saveComplaint(imgUrl) {
      const lng = parseFloat(parsedLocation.lng);
      const lat = parseFloat(parsedLocation.lat);

      const complaint = new Complaint({
        title,
        category,
        priority,
        description,
        address,
        location: parsedLocation,
        locationPoint: {
          type: "Point",
          coordinates: [lng, lat] 
        },
        imageUrl: imgUrl,
        user: req.user.id,
        embedding: [], 
        aiAnalysis: parsedAiAnalysis || undefined,
      });

      const saved = await complaint.save();

      
      setImmediate(async () => {
        try {
          console.log(`⏳ [Async Embedding] Starting background generation for complaint: "${saved.title}" (${saved._id})`);
          const richText = getRichText(saved.category, saved.title, saved.description, saved.address);
          const embedding = await generateEmbedding(richText);
          if (embedding && embedding.length > 0) {
            await Complaint.findByIdAndUpdate(saved._id, { embedding });
            console.log(`✅ [Async Embedding] Embedding successfully generated & cached for: "${saved.title}"`);
          } else {
            console.warn(`⚠️ [Async Embedding] Generation returned empty vector for: "${saved.title}"`);
          }
        } catch (err) {
          console.error(`❌ [Async Embedding] Background generation failed for "${saved.title}":`, err);
        }
      });

      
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
};


exports.getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    console.error("❌ Error fetching user complaints:", err);
    res.status(500).json({ message: "Error fetching complaints", error: err.message });
  }
};


exports.getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (err) {
    console.error("❌ Error fetching all complaints:", err);
    res.status(500).json({ message: "Error fetching complaints", error: err.message });
  }
};


exports.updateComplaintStatus = async (req, res) => {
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

    
    const userNotification = new Notification({
      recipient: updatedComplaint.user._id,
      sender: req.user.id,
      type: "status_update",
      title: "Complaint Status Updated",
      message: `Your complaint "${updatedComplaint.title}" is now marked as "${updatedComplaint.status}".`,
      link: `/complaints/${updatedComplaint._id}`,
    });
    await userNotification.save();

    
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
};


exports.checkDuplicateComplaint = async (req, res) => {
  try {
    const { title, description, category, lat, lng, address } = req.body;
    
    if (!title || !description || !category || !lat || !lng || !address) {
      return res.status(400).json({ message: "Missing required fields for duplicate check." });
    }

    const result = await checkDuplicate({ title, description, category, lat, lng, address });
    res.json(result);
  } catch (err) {
    console.error("❌ Error checking duplicates:", err);
    res.status(500).json({ message: "Error checking duplicates", error: err.message });
  }
};


exports.supportComplaint = async (req, res) => {
  try {
    const complaintId = req.params.id;
    const userId = req.user.id;

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    
    if (complaint.supporters.includes(userId)) {
      return res.status(400).json({ message: "You have already supported this complaint" });
    }

    
    complaint.supporters.push(userId);
    complaint.supportCount = (complaint.supportCount || 0) + 1;
    await complaint.save();

    
    const { broadcastEvent } = require("../utils/socket");
    broadcastEvent("supportUpdated", {
      complaintId: complaint._id,
      supportCount: complaint.supportCount,
    });

    res.json({ message: "Complaint supported successfully", supportCount: complaint.supportCount });
  } catch (err) {
    console.error("❌ Error supporting complaint:", err);
    res.status(500).json({ message: "Error supporting complaint", error: err.message });
  }
};
