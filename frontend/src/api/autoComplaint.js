
import axiosInstance from "./axiosInstance"; 

export const generateComplaint = async (userInput) => {
  const response = await axiosInstance.post(`/autoComplaint/generate`, { userInput });
  return response.data;
};
