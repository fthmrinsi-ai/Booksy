import axios from "axios";

const API_URL = "http://localhost:5000/api/admin/inventory";

// ========================================
// GET INVENTORY
// ========================================

export const getInventory = async () => {
  const token = localStorage.getItem("adminToken");

  const response = await axios.get(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// ========================================
// UPDATE STOCK
// ========================================

export const updateStock = async (id, stockData) => {
  const token = localStorage.getItem("adminToken");

  const response = await axios.put(`${API_URL}/${id}/stock`, stockData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  return response.data;
};
