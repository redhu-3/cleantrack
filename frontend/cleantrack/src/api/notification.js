import axiosInstance from "./axiosInstance";

// ✅ Fetch all notifications for logged-in user (admin or user)
export const getNotifications = async () => {
  const res = await axiosInstance.get("/notifications");
  return res.data;
};

// ✅ Mark notification as read
export const markAsRead = async (id) => {
  const res = await axiosInstance.put(`/notifications/${id}/read`);
  return res.data;
};
