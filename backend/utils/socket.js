// backend/utils/socket.js
let io;
let userSockets = new Map();

function initSocketIO(server) {
  const { Server } = require("socket.io");
  io = new Server(server, {
    cors: {
      origin: "*", // Replace with frontend URL if needed
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("🟢 A user connected:", socket.id);

    socket.on("registerUser", (userId) => {
      userSockets.set(userId, socket.id);
      console.log(`👤 User ${userId} registered with socket ${socket.id}`);
    });

    socket.on("disconnect", () => {
      for (const [userId, sockId] of userSockets.entries()) {
        if (sockId === socket.id) {
          userSockets.delete(userId);
          break;
        }
      }
      console.log("🔴 User disconnected:", socket.id);
    });
  });
}

function sendNotification(userId, data) {
  const socketId = userSockets.get(userId);
  if (io && socketId) {
    io.to(socketId).emit("notification", data);
    console.log(`📢 Notification sent to user ${userId}`);
  } else {
    console.log(`⚠️ User ${userId} not connected or IO not initialized`);
  }
}

module.exports = { initSocketIO, sendNotification };
