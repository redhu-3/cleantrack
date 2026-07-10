import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import AdminLayout from "../../components/AdminLayout/AdminLayout";
import {
  FaClipboardList,
  FaSpinner,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";
import io from "socket.io-client";
import "./AdminDashboard.css";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

function AdminDashboard() {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  });
  const [complaints, setComplaints] = useState([]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  
  useEffect(() => {
    const socket = io("http://localhost:5000");

    const storedUser = localStorage.getItem("authUser");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        const adminId = parsed.id || parsed._id;
        if (adminId) {
          socket.emit("registerUser", adminId);
        }
      } catch (e) {
        console.error(e);
      }
    }

    socket.on("supportUpdated", (data) => {
      const { complaintId, supportCount } = data;
      setComplaints((prev) =>
        prev.map((c) => (c._id === complaintId ? { ...c, supportCount } : c))
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await axiosInstance.get("/complaints");
        const allComplaints = res.data || [];
        setComplaints(allComplaints);

        const pending = allComplaints.filter((c) => c.status === "Pending").length;
        const inProgress = allComplaints.filter((c) => c.status === "In Progress").length;
        const resolved = allComplaints.filter((c) => c.status === "Resolved").length;

        setStats({
          total: allComplaints.length,
          pending,
          inProgress,
          resolved,
        });
      } catch (err) {
        console.error("Error fetching complaints:", err);
      }
    };
    fetchComplaints();
  }, []);

  const pieData = [
    { name: "Pending", value: stats.pending },
    { name: "In Progress", value: stats.inProgress },
    { name: "Resolved", value: stats.resolved },
  ];

  const COLORS = ["#FF6B6B", "#FFA502", "#2ED573"];

  const barData = [
    { name: "Total", value: stats.total },
    { name: "Pending", value: stats.pending },
    { name: "In Progress", value: stats.inProgress },
    { name: "Resolved", value: stats.resolved },
  ];

  return (
    <AdminLayout adminName="Admin" onLogout={handleLogout}>
      <div className="admin-dashboard">
        <header className="welcome-section">
          <h1>Dashboard Overview</h1>
          <p>Track and manage civic complaints in real-time</p>
        </header>

        {}
        <div className="stats-grid">
          <div className="stat-card total">
            <div className="ring-wrap">
              <svg viewBox="0 0 100 100" width="64" height="64">
                <circle className="ring-bg" cx="50" cy="50" r="45" />
                <circle
                  className="ring-fill"
                  cx="50"
                  cy="50"
                  r="45"
                  strokeDasharray="283"
                  strokeDashoffset={0}
                />
              </svg>
              <div className="ring-icon">
                <FaClipboardList />
              </div>
            </div>
            <div className="stat-info">
              <h3>Total Reports</h3>
              <div className="stat-number">{stats.total}</div>
            </div>
          </div>

          <div className="stat-card pending">
            <div className="ring-wrap">
              <svg viewBox="0 0 100 100" width="64" height="64">
                <circle className="ring-bg" cx="50" cy="50" r="45" />
                <circle
                  className="ring-fill"
                  cx="50"
                  cy="50"
                  r="45"
                  strokeDasharray="283"
                  strokeDashoffset={283 - (283 * stats.pending) / (stats.total || 1)}
                />
              </svg>
              <div className="ring-icon">
                <FaExclamationCircle />
              </div>
            </div>
            <div className="stat-info">
              <h3>Pending</h3>
              <div className="stat-number">{stats.pending}</div>
            </div>
          </div>

          <div className="stat-card progress">
            <div className="ring-wrap">
              <svg viewBox="0 0 100 100" width="64" height="64">
                <circle className="ring-bg" cx="50" cy="50" r="45" />
                <circle
                  className="ring-fill"
                  cx="50"
                  cy="50"
                  r="45"
                  strokeDasharray="283"
                  strokeDashoffset={283 - (283 * stats.inProgress) / (stats.total || 1)}
                />
              </svg>
              <div className="ring-icon">
                <FaSpinner className="spin" />
              </div>
            </div>
            <div className="stat-info">
              <h3>In Progress</h3>
              <div className="stat-number">{stats.inProgress}</div>
            </div>
          </div>

          <div className="stat-card resolved">
            <div className="ring-wrap">
              <svg viewBox="0 0 100 100" width="64" height="64">
                <circle className="ring-bg" cx="50" cy="50" r="45" />
                <circle
                  className="ring-fill"
                  cx="50"
                  cy="50"
                  r="45"
                  strokeDasharray="283"
                  strokeDashoffset={283 - (283 * stats.resolved) / (stats.total || 1)}
                />
              </svg>
              <div className="ring-icon">
                <FaCheckCircle />
              </div>
            </div>
            <div className="stat-info">
              <h3>Resolved</h3>
              <div className="stat-number">{stats.resolved}</div>
            </div>
          </div>
        </div>

        {}
        <div className="charts-container">
          <div className="chart-card">
            <h3>Complaint Status Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Complaints Summary (Bar Graph)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#1E90FF" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {}
        <div className="leaderboard-section">
          <div className="leaderboard-card">
            <h3>🔥 Top Supported Complaints</h3>
            <div className="leaderboard-table-wrapper">
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Supporters</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints
                    .slice()
                    .sort((a, b) => (b.supportCount || 0) - (a.supportCount || 0))
                    .slice(0, 5)
                    .map((comp, index) => (
                      <tr key={comp._id}>
                        <td>#{index + 1}</td>
                        <td className="comp-title">{comp.title}</td>
                        <td>{comp.category}</td>
                        <td>
                          <span
                            className={`status-badge status-${comp.status
                              .replace(" ", "-")
                              .toLowerCase()}`}
                          >
                            {comp.status}
                          </span>
                        </td>
                        <td className="support-cell">👥 {comp.supportCount || 0}</td>
                      </tr>
                    ))}
                  {complaints.length === 0 && (
                    <tr>
                      <td colSpan="5" style={{ textAlign: "center", color: "#64748b" }}>
                        No complaints reported yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {}
        <div className="summary-section">
          <div className="summary-card light-blue">
            <h4>This Month</h4>
            <p>Total Complaints: {stats.total}</p>
            <div className="status-row">
              <span className="badge red">Pending: {stats.pending}</span>
              <span className="badge orange">Progress: {stats.inProgress}</span>
              <span className="badge green">Resolved: {stats.resolved}</span>
            </div>
          </div>

          <div className="summary-card light-blue">
            <h4>This Week</h4>
            <p>Total Complaints: {Math.floor(stats.total / 2)}</p>
            <div className="progress-bar">
              <div
                className="progress"
                style={{
                  width: `${(stats.resolved / (stats.total || 1)) * 100}%`,
                }}
              ></div>
            </div>
            <p>
              Resolution Rate:{" "}
              {((stats.resolved / (stats.total || 1)) * 100).toFixed(1)}%
            </p>
          </div>
        </div>

        {}
        <div className="bottom-cards">
          <div className="highlight total">
            <h3>Avg. Resolution Time</h3>
            <p className="stat-number">2.5 days</p>
          </div>
          <div className="highlight pending">
            <h3>Customer Satisfaction</h3>
            <p className="stat-number">94%</p>
          </div>
          <div className="highlight progress">
            <h3>Active Workers</h3>
            <p className="stat-number">24</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminDashboard;
