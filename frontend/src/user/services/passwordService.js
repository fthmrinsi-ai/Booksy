import axios from "axios";
const API_URL = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
}/user/password`;
const getAuthConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const requestChangePasswordOTP = async (data) => {
  const response = await axios.post(
    `${API_URL}/change-password/request-otp`,
    data,
    getAuthConfig(),
  );

  return response.data;
};

export const verifyChangePasswordOTP = async (otp) => {
  const response = await axios.post(
    `${API_URL}/change-password/verify-otp`,
    { otp },
    getAuthConfig(),
  );

  return response.data;
};
