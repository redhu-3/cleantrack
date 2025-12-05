// src/socket.js
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5000"; // ensure backend URL is correct

export const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

// ✅ Helper function to register user after connection
export const registerUserSocket = (userId) => {
  if (!userId) return;
  if (socket.connected) {
    socket.emit("registerUser", userId);
    console.log("🟢 Registered user with socket:", userId);
  } else {
    socket.on("connect", () => {
      socket.emit("registerUser", userId);
      console.log("🟢 Registered user on reconnect:", userId);
    });
  }
};
