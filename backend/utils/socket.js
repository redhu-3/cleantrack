













































let io = null;


const userSockets = new Map();

function initSocketIO(server) {
  const { Server } = require("socket.io");

  io = new Server(server, {
    cors: {
      origin: "*", 
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("🟢 Socket connected:", socket.id);

    
    socket.on("registerUser", (userId) => {
      if (!userId) {
        console.log("⚠️ registerUser called without userId");
        return;
      }

      const uid = userId.toString();

      
      userSockets.set(uid, socket.id);

      console.log(`👤 User ${uid} registered with socket ${socket.id}`);
      console.log("📦 Active users:", Array.from(userSockets.keys()));
    });

    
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


function broadcastEvent(eventName, data) {
  if (io) {
    io.emit(eventName, data);
    console.log(`📢 Broadcasted event "${eventName}" to all connected clients`);
  } else {
    console.log(`⚠️ Failed to broadcast: Socket.IO is not initialized`);
  }
}

module.exports = {
  initSocketIO,
  sendNotification,
  broadcastEvent,
};
