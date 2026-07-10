import React, { useEffect, useState } from "react";
import AdminNavbar from "./AdminNavbar";
import AdminSidebar from "./AdminSidebar";
import axiosInstance from "../../api/axiosInstance";
import "./AdminLayout.css";

const AdminLayout = ({ children }) => {
  const [adminName, setAdminName] = useState("Admin");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
    const fetchAdmin = async () => {
      try {
        const res = await axiosInstance.get("/auth/profile");
        setAdminName(res.data.name || "Admin");
      } catch (err) {
        console.error("Failed to fetch admin:", err);
      }
    };
    fetchAdmin();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <div className={`admin-layout ${isLoaded ? "loaded" : ""}`}>
      <div className="ambient">
        <div className="blob b1"></div>
        <div className="blob b2"></div>
        <div className="blob b3"></div>
        <div className="blob b4"></div>
      </div>
      <AdminNavbar adminName={adminName} onLogout={handleLogout} />
      <div className="admin-content">
        <AdminSidebar />
        <div className="admin-main">{children}</div>
      </div>
    </div>
  );
};

export default AdminLayout;
