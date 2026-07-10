import axiosInstance from "./axiosInstance";


export const createComplaint = async (formData) => {
  const res = await axiosInstance.post("/complaints", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};


export const getMyComplaints = async () => {
  const res = await axiosInstance.get("/complaints/my");
  return res.data;
};


export const getAllComplaints = async () => {
  const res = await axiosInstance.get("/complaints");
  return res.data;
};


export const updateComplaintStatus = async (id, status) => {
  const res = await axiosInstance.put(`/complaints/${id}/status`, { status });
  return res.data;
};


export const checkDuplicateComplaint = async (payload) => {
  const res = await axiosInstance.post("/complaints/check-duplicate", payload);
  return res.data;
};


export const supportComplaint = async (id) => {
  const res = await axiosInstance.post(`/complaints/${id}/support`);
  return res.data;
};

export const analyzeComplaintImage = async (formData) => {
  const res = await axiosInstance.post("/ai/analyze-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};
