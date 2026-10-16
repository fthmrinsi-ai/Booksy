import api from "./api";

export const createOrder = async (orderData) => {
  const token = localStorage.getItem("token");

  const response = await api.post("/user/orders", orderData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getMyOrders = async () => {
  const token = localStorage.getItem("token");

  const response = await api.get("/user/orders", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getMyOrderById = async (id) => {
  const token = localStorage.getItem("token");

  const response = await api.get(`/user/orders/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
