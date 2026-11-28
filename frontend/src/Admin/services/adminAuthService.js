import api from "./api";

export const adminLogin = async (loginData) => {
  const response = await api.post("/admin/auth/login", loginData);

  return response.data;
};

export const adminLogout = async () => {
  const token = localStorage.getItem("adminToken");

  const response = await api.post(
    "/admin/auth/logout",
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

export const forgotAdminPassword = async (email) => {
  const response = await api.post("/admin/auth/forgot-password", {
    email,
  });

  return response.data;
};

export const verifyAdminOTP = async (email, otp) => {
  const response = await api.post("/admin/auth/verify-otp", {
    email,
    otp,
  });

  return response.data;
};

export const resetAdminPassword = async (email, otp, password) => {
  const response = await api.post("/admin/auth/reset-password", {
    email,
    otp,
    password,
  });

  return response.data;
};
export const getAdminDetails = async () => {
  const token = localStorage.getItem("adminToken");

  const response = await api.get("/admin/auth/details", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const changeAdminPassword = async (passwordData) => {
  const token = localStorage.getItem("adminToken");

  const response = await api.put("/admin/auth/change-password", passwordData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
