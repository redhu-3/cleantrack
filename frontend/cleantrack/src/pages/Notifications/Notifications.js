// src/pages/Notifications/Notifications.js
import React, { useEffect } from "react";
import "./Notifications.css";

const Notifications = ({ notifications, setUnreadCount }) => {

  // Reset unread count when page opens
  useEffect(() => {
    setUnreadCount(0);
  }, [setUnreadCount]);

  return (
    <div className="notifications-page">
      <h2>Notifications</h2>

      {notifications.length === 0 ? (
        <p className="no-notifs">No notifications yet</p>
      ) : (
        <ul className="notif-list">
          {notifications.map((n, index) => (
            <li
              key={n._id || index}
              className={`notif-card ${n.isRead ? "read" : "unread"}`}
            >
              <div className="notif-header">
                <strong>{n.title}</strong>
                <span className="notif-time">
                  {new Date(n.createdAt || n.timestamp).toLocaleString()}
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
