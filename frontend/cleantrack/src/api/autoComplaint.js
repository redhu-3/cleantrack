// src/api/autoComplaint.js
import axiosInstance from "./axiosInstance"; // ✅ use axiosInstance (includes JWT)

export const generateComplaint = async (userInput) => {
  const response = await axiosInstance.post(`/autoComplaint/generate`, { userInput });
  return response.data;
};
