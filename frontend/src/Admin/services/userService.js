import api from "./api";

// GET USERS
export const getUsers = async () => {
  const token = localStorage.getItem("adminToken");

  const response = await api.get("/admin/users", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
export const getUserDetails = async (id) => {
  const token = localStorage.getItem("adminToken");

  const response = await api.get(`/admin/users/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
// DELETE USER
export const deleteUser = async (id) => {
  const token = localStorage.getItem("adminToken");

  const response = await api.delete(`/admin/users/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// BLOCK / UNBLOCK USER
export const toggleUserBlock = async (id) => {
  const token = localStorage.getItem("adminToken");

  const response = await api.put(
    `/admin/users/${id}/block`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
