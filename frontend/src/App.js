
import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";


import LandingPage from "./pages/LandingPage/LandingPage";
import DemoStepper from "./pages/Dashboard/DemoStepper";
import AboutUs from "./pages/AboutUs/AboutUs";
import Dashboard from "./pages/Dashboard/Dashboard";
import AdminDashboard from "./pages/Dashboard/AdminDashboard";
import AdminComplaints from "./pages/Dashboard/AdminComplaints";
import AdminNotifications from "./pages/Notifications/AdminNotifications"; 


import { initSocket } from "./utils/socket";

function App() {
  const [user, setUser] = useState(null); 
  const navigate = useNavigate();

  
  const handleAuthSuccess = ({ token, user }) => {
    const userData = {
      id: user.id || user._id, 
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    };

    setUser(userData);
    localStorage.setItem("authUser", JSON.stringify(userData));

    
    initSocket(userData.id);

    
    if (user.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/dashboard");
    }
  };

  
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("authUser");
    navigate("/");
  };

  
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
      {}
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

      {}
      <Route path="/demo" element={<DemoStepper />} />

      {}
      <Route path="/about" element={<AboutUs />} />

      {}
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

      {}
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

      {}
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

      {}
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

      {}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
