// // backend/utils/socket.js
// let io;
// let userSockets = new Map();

// function initSocketIO(server) {
//   const { Server } = require("socket.io");
//   io = new Server(server, {
//     cors: {
//       origin: "*", // Replace with frontend URL if needed
//       methods: ["GET", "POST"],
//     },
//   });

//   io.on("connection", (socket) => {
//     console.log("🟢 A user connected:", socket.id);

//     socket.on("registerUser", (userId) => {
//       userSockets.set(userId, socket.id);
//       console.log(`👤 User ${userId} registered with socket ${socket.id}`);
//     });

//     socket.on("disconnect", () => {
//       for (const [userId, sockId] of userSockets.entries()) {
//         if (sockId === socket.id) {
//           userSockets.delete(userId);
//           break;
//         }
//       }
//       console.log("🔴 User disconnected:", socket.id);
//     });
//   });
// }

// function sendNotification(userId, data) {
//   const socketId = userSockets.get(userId);
//   if (io && socketId) {
//     io.to(socketId).emit("notification", data);
//     console.log(`📢 Notification sent to user ${userId}`);
//   } else {
//     console.log(`⚠️ User ${userId} not connected or IO not initialized`);
//   }
// }

// module.exports = { initSocketIO, sendNotification };
// backend/utils/socket.js

let io = null;

// Map to store: userId -> socketId
const userSockets = new Map();

function initSocketIO(server) {
  const { Server } = require("socket.io");

  io = new Server(server, {
    cors: {
      origin: "*", // change to frontend URL in production
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("🟢 Socket connected:", socket.id);

    // ✅ Register user with socket
    socket.on("registerUser", (userId) => {
      if (!userId) {
        console.log("⚠️ registerUser called without userId");
        return;
      }

      const uid = userId.toString();

      // Save or overwrite socket ID for user
      userSockets.set(uid, socket.id);

      console.log(`👤 User ${uid} registered with socket ${socket.id}`);
      console.log("📦 Active users:", Array.from(userSockets.keys()));
    });

    // ✅ Handle disconnect
    socket.on("disconnect", () => {
      for (const [userId, sockId] of userSockets.entries()) {
        if (sockId === socket.id) {
          userSockets.delete(userId);
          console.log(`🔴 User ${userId} disconnected`);
          break;
        }
      }
    });
  });
}

// ✅ Send notification to specific user
function sendNotification(userId, data) {
  if (!io) {
    console.log("❌ Socket.IO not initialized");
    return;
  }

  if (!userId) {
    console.log("❌ sendNotification called without userId");
    return;
  }

  const uid = userId.toString();
  const socketId = userSockets.get(uid);

  if (socketId) {
    io.to(socketId).emit("notification", data);
    console.log(`📢 Notification sent to user ${uid}`);
  } else {
    console.log(`⚠️ User ${uid} not connected (offline)`);
  }
}

module.exports = {
  initSocketIO,
  sendNotification,
};
