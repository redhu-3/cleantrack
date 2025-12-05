import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import AdminLayout from "../../components/AdminLayout/AdminLayout";
import {
  FaClipboardList,
  FaSpinner,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";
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
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  });

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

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
        {/* 🌟 Floating Icons */}
        <FaClipboardList className="floating-icon icon1" />
        <FaSpinner className="floating-icon icon2" />
        <FaCheckCircle className="floating-icon icon3" />
        <FaExclamationCircle className="floating-icon icon4" />
        <FaClipboardList className="floating-icon icon5" />
        <FaSpinner className="floating-icon icon6" />
        <FaCheckCircle className="floating-icon icon7" />
        <FaExclamationCircle className="floating-icon icon8" />
        <FaClipboardList className="floating-icon icon9" />
        <FaSpinner className="floating-icon icon10" />

        <header className="admin-header">
          <h1>Dashboard Overview</h1>
          <p>Track and manage civic complaints in real-time</p>
        </header>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card blue">
            <FaClipboardList className="icon" />
            <h3>Total Complaints</h3>
            <p>{stats.total}</p>
          </div>
          <div className="stat-card red">
            <FaExclamationCircle className="icon" />
            <h3>Pending</h3>
            <p>{stats.pending}</p>
          </div>
          <div className="stat-card orange">
            <FaSpinner className="icon" />
            <h3>In Progress</h3>
            <p>{stats.inProgress}</p>
          </div>
          <div className="stat-card green">
            <FaCheckCircle className="icon" />
            <h3>Resolved</h3>
            <p>{stats.resolved}</p>
          </div>
        </div>

        {/* Charts */}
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

        {/* Monthly Summary */}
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

        {/* Highlights */}
        <div className="bottom-cards">
          <div className="highlight purple">
            <h3>Avg. Resolution Time</h3>
            <p>2.5 days</p>
          </div>
          <div className="highlight pink">
            <h3>Customer Satisfaction</h3>
            <p>94%</p>
          </div>
          <div className="highlight orange-highlight">
            <h3>Active Workers</h3>
            <p>24</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminDashboard;
