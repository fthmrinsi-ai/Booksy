import api from "./api";

// Signup
export const signupUser = async (userData) => {
  const response = await api.post("/user/auth/signup", userData);
  return response.data;
};

export const verifyEmail = async (email, otp) => {
  const response = await api.post("/user/auth/verify-email", {
    email,
    otp,
  });

  return response.data;
};

// Google Login
export const googleLoginUser = async (credential) => {
  const response = await api.post("/user/auth/google", {
    credential,
  });

  return response.data;
};

// Login
export const loginUser = async (loginData) => {
  const response = await api.post("/user/auth/login", loginData);
  return response.data;
};

// Logout
export const logoutUser = async () => {
  const response = await api.post("/user/auth/logout");
  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await api.post("/user/password/forgot-password", {
    email,
  });

  return response.data;
};

export const verifyResetOTP = async (email, otp) => {
  const response = await api.post("/user/password/verify-otp", {
    email,
    otp,
  });

  return response.data;
};

export const resetPassword = async (email, otp, password) => {
  const response = await api.post("/user/password/reset-password", {
    email,
    otp,
    password,
  });

  return response.data;
};
