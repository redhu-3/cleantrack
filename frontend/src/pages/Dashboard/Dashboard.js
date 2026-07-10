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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    document.body.setAttribute("data-mode", darkMode ? "dark" : "light");
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // Interval for background image rotation removed – gradient background is static

  // Load user & saved notifications
  useEffect(() => {
    const storedUser = localStorage.getItem("authUser");
    const storedNotifs = localStorage.getItem("notifications");

   if (storedNotifs) {
  try {
    const parsed = JSON.parse(storedNotifs);
    setNotifications(parsed);

    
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
    setIsLoaded(true);
  }, []);

  
  // toggleTheme function removed since mode toggling is handled directly in state

  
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

  
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on("connect", () => console.log("Connected to socket server"));

    socket.on("complaintUpdated", (updatedComplaint) => {
      setComplaints((prev) =>
        prev.map((c) => (c._id === updatedComplaint._id ? updatedComplaint : c))
      );
    });

    socket.on("supportUpdated", (data) => {
      const { complaintId, supportCount } = data;
      setComplaints((prev) =>
        prev.map((c) => (c._id === complaintId ? { ...c, supportCount } : c))
      );
      setSelectedComplaint((prev) =>
        prev && prev._id === complaintId ? { ...prev, supportCount } : prev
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
      socket.off("supportUpdated");
      socket.off("notification");
    };
  }, []);

  
  const handleBellClick = () => {
    setActivePage("notifications");

  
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
    <div className={`dashboard ${isLoaded ? "loaded" : ""}`}>
      <div className="ambient"><div className="blob b1"></div><div className="blob b2"></div><div className="blob b3"></div><div className="blob b4"></div></div>

      {}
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


          <button className="mode-btn" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? "☀️ Light mode" : "🌙 Dark mode"}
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

      {}
      <div className="dashboard-container">
        <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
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
                  <div className="ring-wrap">
                    <svg width="64" height="64">
                      <circle className="ring-bg" cx="32" cy="32" r="26"/>
                      <circle className="ring-fill" cx="32" cy="32" r="26" strokeDasharray="163" strokeDashoffset="0"/>
                    </svg>
                    <div className="ring-icon"><FaExclamationTriangle /></div>
                  </div>
                  <div className="stat-info">
                    <h3>Total</h3>
                    <div className="stat-number">{total}</div>
                  </div>
                </div>

                <div className="stat-card pending">
                  <div className="ring-wrap">
                    <svg width="64" height="64">
                      <circle className="ring-bg" cx="32" cy="32" r="26"/>
                      <circle className="ring-fill" cx="32" cy="32" r="26" strokeDasharray="163" strokeDashoffset={total > 0 ? 163 - (163 * pending) / total : 163}/>
                    </svg>
                    <div className="ring-icon"><FaClock /></div>
                  </div>
                  <div className="stat-info">
                    <h3>Pending</h3>
                    <div className="stat-number">{pending}</div>
                  </div>
                </div>

                <div className="stat-card progress">
                  <div className="ring-wrap">
                    <svg width="64" height="64">
                      <circle className="ring-bg" cx="32" cy="32" r="26"/>
                      <circle className="ring-fill" cx="32" cy="32" r="26" strokeDasharray="163" strokeDashoffset={total > 0 ? 163 - (163 * inProgress) / total : 163}/>
                    </svg>
                    <div className="ring-icon"><FaSpinner className="spin" /></div>
                  </div>
                  <div className="stat-info">
                    <h3>In Progress</h3>
                    <div className="stat-number">{inProgress}</div>
                  </div>
                </div>

                <div className="stat-card resolved">
                  <div className="ring-wrap">
                    <svg width="64" height="64">
                      <circle className="ring-bg" cx="32" cy="32" r="26"/>
                      <circle className="ring-fill" cx="32" cy="32" r="26" strokeDasharray="163" strokeDashoffset={total > 0 ? 163 - (163 * resolved) / total : 163}/>
                    </svg>
                    <div className="ring-icon"><FaCheckCircle /></div>
                  </div>
                  <div className="stat-info">
                    <h3>Resolved</h3>
                    <div className="stat-number">{resolved}</div>
                  </div>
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
                        <span className="issue-supporters" style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "0.9rem", color: "#64748b" }}>
                          👥 {c.supportCount || 0}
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
            <p><strong>Supporters:</strong> 👥 {selectedComplaint.supportCount || 0}</p>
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
