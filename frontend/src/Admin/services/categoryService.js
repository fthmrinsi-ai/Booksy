import axios from "axios";

const API_URL = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
}/admin/categories`;

export const getCategories = async ({
  page = 1,
  limit = 5,
  search = "",
} = {}) => {
  const token = localStorage.getItem("adminToken");

  const response = await axios.get(API_URL, {
    params: { page, limit, search },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getCategory = async (id) => {
  const token = localStorage.getItem("adminToken");

  const response = await axios.get(`${API_URL}/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const createCategory = async (categoryData) => {
  const token = localStorage.getItem("adminToken");

  const response = await axios.post(API_URL, categoryData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const updateCategory = async (id, categoryData) => {
  const token = localStorage.getItem("adminToken");

  const response = await axios.put(`${API_URL}/${id}`, categoryData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const deleteCategory = async (id) => {
  const token = localStorage.getItem("adminToken");

  const response = await axios.delete(`${API_URL}/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
