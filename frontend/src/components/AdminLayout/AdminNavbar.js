
import React, { useState, useEffect } from "react";
import {
  FaUserCircle,
  FaSignOutAlt,
  FaMoon,
  FaSun,
  FaBell,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import axios from "axios";
import "./AdminNavbar.css";


const socket = io("http://localhost:5000");

const AdminNavbar = ({ adminName, onLogout }) => {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  
  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    if (storedTheme === "dark") {
      setDarkMode(true);
      document.body.setAttribute("data-mode", "dark");
    } else {
      document.body.setAttribute("data-mode", "light");
    }
  }, []);

  
  const toggleTheme = () => {
    const newTheme = !darkMode;
    setDarkMode(newTheme);
    localStorage.setItem("theme", newTheme ? "dark" : "light");
    document.body.setAttribute("data-mode", newTheme ? "dark" : "light");
  };

  
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setNotifications(res.data);
        const unread = res.data.filter((n) => !n.isRead).length;
        setUnreadCount(unread);
      } catch (err) {
        console.error("Error fetching notifications:", err);
      }
    };

    fetchNotifications();

    
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  
  useEffect(() => {
    const admin = JSON.parse(localStorage.getItem("user"));
    if (!admin?._id) return;

    
    socket.emit("registerUser", admin._id);
    console.log("🟢 Admin socket registered:", admin._id);

    
    socket.on("notification", (data) => {
      console.log("🔔 New real-time notification:", data);
      setNotifications((prev) => [data, ...prev]);
      setUnreadCount((count) => count + 1);
    });

    return () => {
      socket.off("notification");
    };
  }, []);

  
  const toggleDropdown = () => setShowDropdown(!showDropdown);

  
  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        "http://localhost:5000/api/notifications/mark-read",
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setNotifications((prev) =>
        prev.map((n) => ({ ...n, isRead: true }))
      );
      setUnreadCount(0);
    } catch (err) {
      console.error("Error marking notifications as read:", err);
    }
  };

  
  const goToNotificationsPage = () => {
    setShowDropdown(false);
    navigate("/admin/notifications");
  };

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <div className="logo-text">
          <span className="logo-name">CleanTrack Admin</span>
          <span className="tagline">Smart Civic Management</span>
        </div>
      </div>

      <div className="admin-header-right">
        {}
        <button className="mode-btn" onClick={toggleTheme}>
          {darkMode ? "☀️ Light mode" : "🌙 Dark mode"}
        </button>

        {}
        <div className="notification-container">
          <button
            className="notification-btn"
            onClick={() => {
              toggleDropdown();
              markAllAsRead();
            }}
          >
            <FaBell />
            {unreadCount > 0 && (
              <span className="notification-badge">{unreadCount}</span>
            )}
          </button>

          {showDropdown && (
            <div className="notification-dropdown">
              <div className="dropdown-header">
                <h4>Notifications</h4>
                <button
                  className="view-all-btn"
                  onClick={goToNotificationsPage}
                >
                  View All
                </button>
              </div>

              {notifications.length > 0 ? (
                <ul>
                  {notifications.slice(0, 5).map((note, index) => (
                    <li
                      key={index}
                      className={`notification-item ${
                        note.isRead ? "read" : "unread"
                      }`}
                    >
                      <strong>{note.title || "New Complaint Received"}</strong>
                      <p>{note.message || note.description}</p>
                      <span className="time">
                        {new Date(note.createdAt).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="no-notifications">No new notifications</p>
              )}
            </div>
          )}
        </div>

        {}
        <div className="admin-user-info">
          <FaUserCircle className="user-avatar" />
          <span className="admin-name">{adminName || "Admin"}</span>
          <button className="logout-btn" onClick={onLogout}>
            <FaSignOutAlt />
          </button>
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
