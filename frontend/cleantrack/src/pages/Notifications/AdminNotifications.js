import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AdminNotifications.css";
import AdminSidebar from "../../components/AdminLayout/AdminSidebar";
import AdminNavbar from "../../components/AdminLayout/AdminNavbar";

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  // Fetch all notifications
  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(res.data);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mark as read when clicked
  const markAsRead = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error("Error marking as read:", err);
    }
  };

  return (
    <div className="admin-layout">
      <AdminNavbar />
      <div className="admin-content">
        <AdminSidebar />

        <main className="notifications-page">
          <h2 className="page-title">All Notifications</h2>
          {notifications.length > 0 ? (
            <ul className="notifications-list">
              {notifications.map((note) => (
                <li
                  key={note._id}
                  className={`notification-item ${
                    note.read ? "read" : "unread"
                  }`}
                  onClick={() => markAsRead(note._id)}
                >
                  <div className="notification-header">
                    <strong>{note.title || "New Complaint Received"}</strong>
                    <span className="time">
                      {new Date(note.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p>{note.message || note.description}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="no-notifications">No notifications available</p>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminNotifications;
