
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
    imageUrl: { type: String }, 
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, 
    status: { type: String, enum: ["Pending", "In Progress", "Resolved"], default: "Pending" },
    supportCount: { type: Number, default: 0 },
    supporters: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    embedding: { type: [Number], default: [] },
    locationPoint: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number] } 
    },
    aiAnalysis: {
      category: { type: String },
      severity: { type: String },
      confidence: { type: Number },
      department: { type: String },
      reason: { type: String },
      suggestedTitle: { type: String },
      suggestedDescription: { type: String },
    },
  },
  { timestamps: true }
);

complaintSchema.index({ locationPoint: "2dsphere" });

module.exports = mongoose.model("Complaint", complaintSchema);
