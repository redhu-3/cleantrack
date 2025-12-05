import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  FaTachometerAlt,
  FaChartPie,
  FaBell,
  FaUserCircle,
  FaExclamationTriangle,
  FaBars,
  FaChevronLeft,
} from "react-icons/fa";
import "./AdminSidebar.css";

const AdminSidebar = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <aside className={`admin-sidebar ${sidebarOpen ? "open" : "collapsed"}`}>
      {/* Sidebar Header */}
      <div className="sidebar-header">
        <button
          className="toggle-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <FaChevronLeft /> : <FaBars />}
        </button>
        {sidebarOpen && (
          <h2 className="sidebar-title">
            CleanTrack <span className="subtitle">Admin</span>
          </h2>
        )}
      </div>

      {/* Sidebar Menu */}
      <ul className="sidebar-menu">
        <li>
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) => (isActive ? "active-link" : "")}
          >
            <FaTachometerAlt className="icon" />
            {sidebarOpen && <span>Dashboard</span>}
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/admin/complaints"
            className={({ isActive }) => (isActive ? "active-link" : "")}
          >
            <FaExclamationTriangle className="icon" />
            {sidebarOpen && <span>Complaints</span>}
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/admin/analytics"
            className={({ isActive }) => (isActive ? "active-link" : "")}
          >
            <FaChartPie className="icon" />
            {sidebarOpen && <span>Analytics</span>}
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/admin/notifications"
            className={({ isActive }) => (isActive ? "active-link" : "")}
          >
            <FaBell className="icon" />
            {sidebarOpen && <span>Notifications</span>}
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/admin/profile"
            className={({ isActive }) => (isActive ? "active-link" : "")}
          >
            <FaUserCircle className="icon" />
            {sidebarOpen && <span>Profile</span>}
          </NavLink>
        </li>
      </ul>
    </aside>
  );
};

export default AdminSidebar;
