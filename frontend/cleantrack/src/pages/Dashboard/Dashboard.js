import React, { useState, useEffect } from "react";
import "./Dashboard.css";
import ReportIssue from "../ReportIssue/ReportIssue";
import MyIssues from "../MyIssues/MyIssues";
import Notifications from "../Notifications/Notifications";
import { getMyComplaints } from "../../api/complaint";
import {
  FaHome,
  FaPlusCircle,
  FaList,
  FaUserCog,
  FaSignOutAlt,
  FaClock,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSpinner,
  FaTimes,
  FaUserCircle,
  FaBell,
  FaBars,
  FaChevronLeft,
  FaMoon,
  FaSun,
} from "react-icons/fa";
import { getSocket, initSocket } from "../../utils/socket";

function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("dashboard");
  const [localUser, setLocalUser] = useState(null);
  const [userRole, setUserRole] = useState("");
  const [complaints, setComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // 🌆 Background slideshow setup
  const backgroundImages = [
    "/assert/savewater.jpg",
    "/assert/Slideer2pic-1.jpg",
    "/assert/sw1.jpg",
    "/assert/sw2.jpg",
    "/assert/takewaste.jpg",
    "/assert/Slider1pic-1.jpg",
    "/assert/savewater.jpg",
    "/assert/Slideer2pic-1.jpg",
  ];
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBgIndex((prevIndex) => (prevIndex + 1) % backgroundImages.length);
    }, 3000); // Change image every 3 seconds
    return () => clearInterval(interval);
  }, []);

  // Load user & saved notifications
  useEffect(() => {
    const storedUser = localStorage.getItem("authUser");
    const storedNotifs = localStorage.getItem("notifications");
    const storedTheme = localStorage.getItem("theme");

    if (storedTheme === "dark") setDarkMode(true);

   if (storedNotifs) {
  try {
    const parsed = JSON.parse(storedNotifs);
    setNotifications(parsed);

    // ✅ calculate unread properly
    const unread = parsed.filter(n => !n.isRead).length;
    setUnreadCount(unread);
  } catch {
    localStorage.removeItem("notifications");
  }
}


    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        const userData = parsedUser.user || parsedUser;
        setLocalUser(userData);
        setUserRole(userData.role || "Citizen");
        if (userData._id) initSocket(userData._id);
      } catch (err) {
        console.error("Error parsing stored user:", err);
      }
    }
  }, []);

  // Theme toggle
  const toggleTheme = () => {
    setDarkMode(!darkMode);
    localStorage.setItem("theme", !darkMode ? "dark" : "light");
  };

  // Fetch complaints
  const fetchComplaints = async () => {
    try {
      const data = await getMyComplaints();
      setComplaints(data);
    } catch (err) {
      console.error("Error fetching complaints:", err);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // Socket.io events
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on("connect", () => console.log("Connected to socket server"));

    socket.on("complaintUpdated", (updatedComplaint) => {
      setComplaints((prev) =>
        prev.map((c) => (c._id === updatedComplaint._id ? updatedComplaint : c))
      );
    });

    socket.on("notification", (data) => {
  const newNotification = { ...data, isRead: false };

  setNotifications((prev) => {
    const updated = [newNotification, ...prev];
    localStorage.setItem("notifications", JSON.stringify(updated));
    return updated;
  });

  setUnreadCount((prev) => prev + 1);
});


    return () => {
      socket.off("connect");
      socket.off("complaintUpdated");
      socket.off("notification");
    };
  }, []);

  // Reset unread count when notifications page is opened
  const handleBellClick = () => {
  setShowDropdown(false);
  setActivePage("notifications");

  // ✅ mark all as read
  const updated = notifications.map(n => ({
    ...n,
    isRead: true,
  }));

  setNotifications(updated);
  localStorage.setItem("notifications", JSON.stringify(updated));
  setUnreadCount(0);
};


  const handleLogout = () => {
    localStorage.removeItem("authUser");
    localStorage.removeItem("loggedInUserRole");
    localStorage.removeItem("notifications");
    if (onLogout) onLogout();
  };

  const total = complaints.length;
  const pending = complaints.filter((c) => c.status === "Pending").length;
  const inProgress = complaints.filter((c) => c.status === "In Progress").length;
  const resolved = complaints.filter((c) => c.status === "Resolved").length;

  return (
    <div className={`dashboard ${darkMode ? "dark-theme" : "light-theme"}`}>
      {/* 🌄 Background slideshow */}
      <div className="background-slideshow">
        {backgroundImages.map((image, index) => (
          <div
            key={index}
            className={`slide ${index === currentBgIndex ? "active" : ""}`}
            style={{ backgroundImage: `url(${image})` }}
          ></div>
        ))}
      </div>

      {/* HEADER */}
      <header className="dashboard-header">
        <div className="header-left">
          <button className="hamburger-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <FaBars />
          </button>
          <div className="logo-text">
            <span className="logo-name">CleanTrack</span>
            <span className="tagline">Smart Civic Issue Tracker</span>
          </div>
        </div>

        <div className="header-right">
          <button className="theme-toggle-btn" onClick={toggleTheme}>
            {darkMode ? <FaSun /> : <FaMoon />}
          </button>

          <div className="notification-container">
            <button className="notification-bell" onClick={handleBellClick}>
              <FaBell />
              {unreadCount > 0 && <span className="notif-count">{unreadCount}</span>}
            </button>
          </div>

          <div className="user-info">
            <FaUserCircle className="user-avatar" />
            <span className="user-name">{localUser?.name || "Guest"}</span>
            <span className="user-role">{userRole || "Citizen"}</span>
            <button className="logout-btn" onClick={handleLogout}>
              <FaSignOutAlt />
            </button>
          </div>
        </div>
      </header>

      {/* BODY */}
      <div className="dashboard-container">
        <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
          <button className="collapse-btn" onClick={() => setSidebarOpen(false)}>
            <FaChevronLeft />
          </button>
          <nav className="sidebar-nav">
            <a
              href="#dashboard"
              className={`nav-item ${activePage === "dashboard" ? "active" : ""}`}
              onClick={() => setActivePage("dashboard")}
            >
              <FaHome /> {sidebarOpen && <span>Dashboard</span>}
            </a>
            <a
              href="#report"
              className={`nav-item ${activePage === "report" ? "active" : ""}`}
              onClick={() => setActivePage("report")}
            >
              <FaPlusCircle /> {sidebarOpen && <span>Report Issue</span>}
            </a>
            <a
              href="#my-issues"
              className={`nav-item ${activePage === "my-issues" ? "active" : ""}`}
              onClick={() => setActivePage("my-issues")}
            >
              <FaList /> {sidebarOpen && <span>My Issues</span>}
            </a>
            <a
              href="#notifications"
              className={`nav-item ${activePage === "notifications" ? "active" : ""}`}
              onClick={handleBellClick}
            >
              <FaBell /> {sidebarOpen && <span>Notifications</span>}
            </a>
            <a
              href="#profile"
              className={`nav-item ${activePage === "profile" ? "active" : ""}`}
              onClick={() => setActivePage("profile")}
            >
              <FaUserCog /> {sidebarOpen && <span>Profile</span>}
            </a>
          </nav>
        </aside>

        <main className="main-content">
          {activePage === "dashboard" && (
            <>
              <div className="welcome-section">
                <h1>Welcome back, {localUser?.name || "Guest"}!</h1>
                <p>Here's an overview of your reported issues</p>
              </div>

              <div className="stats-grid">
                <div className="stat-card total">
                  <h3>Total Issues</h3>
                  <div className="stat-number">{total}</div>
                  <FaExclamationTriangle className="stat-icon" />
                </div>
                <div className="stat-card pending">
                  <h3>Pending</h3>
                  <div className="stat-number">{pending}</div>
                  <FaClock className="stat-icon" />
                </div>
                <div className="stat-card progress">
                  <h3>In Progress</h3>
                  <div className="stat-number">{inProgress}</div>
                  <FaSpinner className="stat-icon spin" />
                </div>
                <div className="stat-card resolved">
                  <h3>Resolved</h3>
                  <div className="stat-number">{resolved}</div>
                  <FaCheckCircle className="stat-icon" />
                </div>
              </div>

              <div className="recent-issues">
                <div className="section-header">
                  <h2>Recent Issues</h2>
                </div>

                {complaints.length === 0 ? (
                  <div className="empty-state">
                    <FaExclamationTriangle className="empty-icon" />
                    <p>No issues reported yet</p>
                    <button
                      className="report-first-btn"
                      onClick={() => setActivePage("report")}
                    >
                      Report your first issue
                    </button>
                  </div>
                ) : (
                  <ul className="issues-list">
                    {complaints.slice(0, 5).map((c) => (
                      <li key={c._id} className="issue-item">
                        <span className="issue-title">{c.title}</span>
                        <span className="issue-category">{c.category}</span>
                        <span
                          className={`issue-status status-${c.status
                            .replace(" ", "-")
                            .toLowerCase()}`}
                        >
                          {c.status}
                        </span>
                        <span className="issue-date">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                        <button
                          className="view-btn"
                          onClick={() => setSelectedComplaint(c)}
                        >
                          View
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}

          {activePage === "report" && (
            <ReportIssue onCancel={() => setActivePage("dashboard")} />
          )}

          {activePage === "profile" && (
            <div className="profile-page">
              <h2>Profile</h2>
              <p><strong>Name:</strong> {localUser?.name}</p>
              <p><strong>Email:</strong> {localUser?.email}</p>
              <p><strong>Role:</strong> {userRole || "Citizen"}</p>
            </div>
          )}

          {activePage === "my-issues" && <MyIssues />}
          {activePage === "notifications" && (
            <Notifications
              notifications={notifications}
              setNotifications={setNotifications}
              setUnreadCount={setUnreadCount}
            />
          )}
        </main>
      </div>

      {selectedComplaint && (
        <div className="modal-overlay">
          <div className="modal-box">
            <button className="modal-close" onClick={() => setSelectedComplaint(null)}>
              <FaTimes />
            </button>
            <h2>{selectedComplaint.title}</h2>
            <p><strong>Category:</strong> {selectedComplaint.category}</p>
            <p><strong>Status:</strong> {selectedComplaint.status}</p>
            <p><strong>Priority:</strong> {selectedComplaint.priority}</p>
            <p><strong>Description:</strong> {selectedComplaint.description}</p>
            <p><strong>Address:</strong> {selectedComplaint.address}</p>
            <p><strong>Date:</strong> {new Date(selectedComplaint.createdAt).toLocaleString()}</p>
            {selectedComplaint.imageUrl && (
              <img src={selectedComplaint.imageUrl} alt="Issue" className="modal-image" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
