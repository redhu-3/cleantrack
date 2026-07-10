
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const connectDB = require("./config/db");


const authRoutes = require("./routes/auth");
const complaintRoutes = require("./routes/complaints");
const uploadRoutes = require("./routes/upload");
const autoComplaintRoutes = require("./routes/autoComplaintRoutes");
const aiRoutes = require("./routes/aiRoutes");
const testNotificationRoute = require("./routes/testNotification"); 
const notificationRoutes = require("./routes/notifications");


const { initSocketIO } = require("./utils/socket");

dotenv.config();
console.log("🚀 server.js started...");

const app = express();
app.use(express.json());
app.use(cors());


connectDB();


const server = http.createServer(app);


initSocketIO(server);


app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/autoComplaint", autoComplaintRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/test", testNotificationRoute); 
app.use("/api/notifications", notificationRoutes);


app.get("/", (req, res) => res.send("Backend is running ✅"));


const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
