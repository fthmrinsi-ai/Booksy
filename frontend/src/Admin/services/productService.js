import axios from "axios";

const API_URL = "http://localhost:5000/api/admin/products";

const getConfig = () => {
  const token = localStorage.getItem("adminToken");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// GET PRODUCTS

export const getProducts = async () => {
  const response = await axios.get(API_URL, getConfig());

  return response.data;
};

// GET SINGLE PRODUCT

export const getProduct = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`, getConfig());

  return response.data;
};

// CREATE PRODUCT

export const createProduct = async (formData) => {
  const token = localStorage.getItem("adminToken");

  const response = await axios.post(API_URL, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

// UPDATE PRODUCT
export const updateProduct = async (id, formData) => {
  const token = localStorage.getItem("adminToken");

  const response = await axios.put(`${API_URL}/${id}`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
// SOFT DELETE

export const deleteProduct = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`, getConfig());

  return response.data;
};
