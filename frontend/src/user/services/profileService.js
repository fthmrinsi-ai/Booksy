import api from "./api";

export const getProfile = async () => {
  const token = localStorage.getItem("token");

  const response = await api.get("/user/profile", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const updateProfile = async (profileData) => {
  const token = localStorage.getItem("token");

  const response = await api.put("/user/profile", profileData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
export const requestEmailChange = async (newEmail) => {
  const token = localStorage.getItem("token");

  const response = await api.post(
    "/user/profile/request-email-change",
    { newEmail },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
export const verifyEmailChange = async (otp) => {
  const token = localStorage.getItem("token");

  const response = await api.post(
    "/user/profile/verify-email-change",
    { otp },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
export const getAddresses = async () => {
  const token = localStorage.getItem("token");

  const response = await api.get("/user/addresses", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const createAddress = async (addressData) => {
  const token = localStorage.getItem("token");

  const response = await api.post("/user/addresses", addressData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const updateAddress = async (id, addressData) => {
  const token = localStorage.getItem("token");

  const response = await api.put(`/user/addresses/${id}`, addressData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const deleteAddress = async (id) => {
  const token = localStorage.getItem("token");

  const response = await api.delete(`/user/addresses/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
