// backend/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const connectDB = require("./config/db");

// ✅ Import routes
const authRoutes = require("./routes/auth");
const complaintRoutes = require("./routes/complaints");
const uploadRoutes = require("./routes/upload");
const autoComplaintRoutes = require("./routes/autoComplaintRoutes");
const testNotificationRoute = require("./routes/testNotification"); // ✅ Added test route
const notificationRoutes=require("./routes/notifications");

// ✅ Import socket initialization
const { initSocketIO } = require("./utils/socket");

dotenv.config();
console.log("🚀 server.js started...");

const app = express();
app.use(express.json());
app.use(cors());

// ✅ Connect MongoDB
connectDB();

// ✅ Create HTTP server
const server = http.createServer(app);

// ✅ Initialize Socket.IO
initSocketIO(server);

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/autoComplaint", autoComplaintRoutes);
app.use("/api/test", testNotificationRoute); // ✅ Test notification route
app.use("/api/notifications",notificationRoutes)

// ✅ Default route
app.get("/", (req, res) => res.send("Backend is running ✅"));

// ✅ Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
