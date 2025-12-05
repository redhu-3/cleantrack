import axiosInstance from "./axiosInstance";

// Create new complaint
export const createComplaint = async (formData) => {
  const res = await axiosInstance.post("/complaints", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

// Fetch complaints for logged-in user
export const getMyComplaints = async () => {
  const res = await axiosInstance.get("/complaints/my");
  return res.data;
};

// Fetch all complaints (Admin only)
export const getAllComplaints = async () => {
  const res = await axiosInstance.get("/complaints");
  return res.data;
};

// Update complaint status (Admin only)
export const updateComplaintStatus = async (id, status) => {
  const res = await axiosInstance.put(`/complaints/${id}/status`, { status });
  return res.data;
};
