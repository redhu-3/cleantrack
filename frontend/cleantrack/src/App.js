// src/App.js
import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

// ✅ Pages
import LandingPage from "./pages/LandingPage/LandingPage";
import DemoStepper from "./pages/Dashboard/DemoStepper";
import AboutUs from "./pages/AboutUs/AboutUs";
import Dashboard from "./pages/Dashboard/Dashboard";
import AdminDashboard from "./pages/Dashboard/AdminDashboard";
import AdminComplaints from "./pages/Dashboard/AdminComplaints";
import AdminNotifications from "./pages/Notifications/AdminNotifications"; // ✅ Notifications Page

// ✅ Socket setup
import { initSocket } from "./utils/socket";

function App() {
  const [user, setUser] = useState(null); // { id, name, email, role, token }
  const navigate = useNavigate();

  // ✅ Handle successful login/register
  const handleAuthSuccess = ({ token, user }) => {
    const userData = {
      id: user.id || user._id, // normalize ID
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    };

    setUser(userData);
    localStorage.setItem("authUser", JSON.stringify(userData));

    // ✅ Initialize Socket.IO
    initSocket(userData.id);

    // ✅ Redirect by role
    if (user.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/dashboard");
    }
  };

  // ✅ Logout
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("authUser");
    navigate("/");
  };

  // ✅ Restore session on page refresh
  useEffect(() => {
    const savedUser = localStorage.getItem("authUser");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      initSocket(parsedUser.id);
    }
  }, []);

  return (
    <Routes>
      {/* 🏠 Landing / Home */}
      <Route
        path="/"
        element={
          user ? (
            user.role === "admin" ? (
              <AdminDashboard user={user} onLogout={handleLogout} />
            ) : (
              <Dashboard user={user} onLogout={handleLogout} />
            )
          ) : (
            <LandingPage onLoginSuccess={handleAuthSuccess} />
          )
        }
      />

      {/* 🎥 Demo Page */}
      <Route path="/demo" element={<DemoStepper />} />

      {/* ℹ️ About Page */}
      <Route path="/about" element={<AboutUs />} />

      {/* 👤 User Dashboard */}
      <Route
        path="/dashboard"
        element={
          user ? (
            <Dashboard user={user} onLogout={handleLogout} />
          ) : (
            <Navigate to="/" />
          )
        }
      />

      {/* 🧭 Admin Dashboard */}
      <Route
        path="/admin"
        element={
          user && user.role === "admin" ? (
            <AdminDashboard user={user} onLogout={handleLogout} />
          ) : (
            <Navigate to="/" />
          )
        }
      />

      {/* 📋 Admin Complaints */}
      <Route
        path="/admin/complaints"
        element={
          user && user.role === "admin" ? (
            <AdminComplaints user={user} onLogout={handleLogout} />
          ) : (
            <Navigate to="/" />
          )
        }
      />

      {/* 🔔 Admin Notifications (New Page) */}
      <Route
        path="/admin/notifications"
        element={
          user && user.role === "admin" ? (
            <AdminNotifications user={user} onLogout={handleLogout} />
          ) : (
            <Navigate to="/" />
          )
        }
      />

      {/* 🚫 Fallback */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
