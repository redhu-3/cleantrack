// src/utils/socket.js
import { io } from "socket.io-client";

let socket;

export const initSocket = (userId) => {
  if (!socket) {
    socket = io("http://localhost:5000", {
      transports: ["websocket"],
      withCredentials: true,
    });

    socket.on("connect", () => {
      console.log("🟢 Connected to socket server:", socket.id);

      if (userId) {
        socket.emit("registerUser", userId);
        console.log("✅ Registered user socket for:", userId);
      }
    });

    socket.on("disconnect", () => {
      console.log("🔴 Socket disconnected");
    });
  } else if (userId) {
    // If socket already exists, just register user again
    socket.emit("registerUser", userId);
  }

  return socket;
};

export const getSocket = () => socket;
