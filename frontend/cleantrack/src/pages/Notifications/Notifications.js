// src/pages/Notifications/Notifications.js
import React, { useEffect, useState } from "react";
import "./Notifications.css";

const Notifications = ({ notifications, setNotifications, setUnreadCount }) => {
  const [savedNotifications, setSavedNotifications] = useState([]);

  // Load saved notifications on mount
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("notifications")) || [];
    setSavedNotifications(stored);

    // Reset unread count when page is opened
    setUnreadCount(0);
  }, []);

  // Save new notifications to localStorage
  useEffect(() => {
    if (notifications.length > 0) {
      const updated = [...savedNotifications, ...notifications];
      const unique = Array.from(
        new Map(updated.map((n) => [n.timestamp, n])).values()
      );
      setSavedNotifications(unique);
      localStorage.setItem("notifications", JSON.stringify(unique));
      setNotifications([]); // Clear temporary ones
    }
  }, [notifications]);

  return (
    <div className="notifications-page">
      <h2>Notifications</h2>
      {savedNotifications.length === 0 ? (
        <p className="no-notifs">No notifications yet</p>
      ) : (
        <ul className="notif-list">
          {savedNotifications
            .slice()
            .reverse()
            .map((n, index) => (
              <li key={index} className="notif-card">
                <div className="notif-header">
                  <strong>{n.title}</strong>
                  <span className="notif-time">
                    {new Date(n.timestamp).toLocaleString()}
                  </span>
                </div>
                <p>{n.message}</p>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
};

export default Notifications;
