// backend/models/Complaint.js
const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    description: { type: String, required: true },
    address: { type: String, required: true },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    imageUrl: { type: String }, // ✅ Cloudinary image link
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // optional (if login required)
    status: { type: String, enum: ["Pending", "In Progress", "Resolved"], default: "Pending" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Complaint", complaintSchema);
