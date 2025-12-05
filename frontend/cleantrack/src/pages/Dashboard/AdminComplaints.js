// src/pages/Dashboard/AdminComplaints.js
import React, { useEffect, useState } from "react";
import { getAllComplaints, updateComplaintStatus } from "../../api/complaint";

// 🧭 Import Admin layout components
import AdminSidebar from "../../components/AdminLayout/AdminSidebar";
import AdminNavbar from "../../components/AdminLayout/AdminNavbar";

import "./AdminComplaints.css";

function AdminComplaints() {
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);

  // ✅ Fetch complaints from backend
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const data = await getAllComplaints();
        data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setIssues(data);
      } catch (err) {
        console.error("Error fetching complaints", err);
      }
    };
    fetchComplaints();
  }, []);

  // ✅ Update complaint status
  const handleStatusChange = async (id, status) => {
    try {
      const updated = await updateComplaintStatus(id, status);
      setIssues((prev) =>
        prev.map((i) => (i._id === id ? { ...i, status: updated.status } : i))
      );
    } catch (err) {
      console.error("Error updating status", err);
    }
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content Area */}
      <div className="admin-main">
        {/* Navbar */}
        <AdminNavbar />

        <div className="admin-content">
          <h2>Reported Complaints</h2>

          {issues.length === 0 ? (
            <p>No complaints reported yet.</p>
          ) : (
            <table className="issues-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Address</th>
                  <th>Location</th>
                  <th>Reported By</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue) => (
                  <tr key={issue._id}>
                    <td>
                      {issue.imageUrl ? (
                        <img
                          src={issue.imageUrl}
                          alt="complaint"
                          width="60"
                          height="60"
                          style={{ borderRadius: "6px", objectFit: "cover" }}
                        />
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>{issue.title}</td>
                    <td>{issue.category || "-"}</td>
                    <td>{issue.priority || "-"}</td>
                    <td>
                      <select
                        value={issue.status}
                        onChange={(e) =>
                          handleStatusChange(issue._id, e.target.value)
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                    <td>{issue.address || "-"}</td>
                    <td>
                      {issue.location ? (
                        <a
                          href={`https://www.google.com/maps?q=${issue.location.lat},${issue.location.lng}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View Map
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>
                   <td>
  {issue.user
    ? `${issue.user.name} (${issue.user.email})`
    : "-"}
</td>

                    <td>
                      {issue.createdAt
                        ? new Date(issue.createdAt).toLocaleString()
                        : "-"}
                    </td>
                    <td>
                      <button onClick={() => setSelectedIssue(issue)}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedIssue && (
            <div className="modal">
              <div className="modal-content">
                <h3>{selectedIssue.title}</h3>
                {selectedIssue.imageUrl && (
                  <img
                    src={selectedIssue.imageUrl}
                    alt="complaint"
                    style={{ maxWidth: "100%", borderRadius: "8px" }}
                  />
                )}
                <p><strong>Category:</strong> {selectedIssue.category}</p>
                <p><strong>Priority:</strong> {selectedIssue.priority}</p>
                <p><strong>Status:</strong> {selectedIssue.status}</p>
                <p><strong>Address:</strong> {selectedIssue.address}</p>
                <p>
                  <strong>Location:</strong>{" "}
                  {selectedIssue.location ? (
                    <a
                      href={`https://www.google.com/maps?q=${selectedIssue.location.lat},${selectedIssue.location.lng}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open in Maps
                    </a>
                  ) : (
                    "-"
                  )}
                </p>
                <p><strong>Reported By:</strong> {selectedIssue.reporterEmail}</p>
                <p><strong>Created:</strong> {new Date(selectedIssue.createdAt).toLocaleString()}</p>
                <button onClick={() => setSelectedIssue(null)}>Close</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminComplaints;
