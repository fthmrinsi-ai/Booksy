import api from "./api";

const getAuthConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Create order
export const createOrder = async (orderData) => {
  const response = await api.post("/user/orders", orderData, getAuthConfig());

  return response.data;
};

// Get all logged-in user's orders
export const getMyOrders = async () => {
  const response = await api.get("/user/orders", getAuthConfig());

  return response.data;
};

// Get one order by ID
export const getMyOrderById = async (id) => {
  const response = await api.get(`/user/orders/${id}`, getAuthConfig());

  return response.data;
};

// Cancel order
export const cancelMyOrder = async (id, cancelReason) => {
  const response = await api.post(
    `/user/orders/${id}/cancel`,
    { cancelReason },
    getAuthConfig(),
  );

  return response.data;
};

// Request order return
export const requestOrderReturn = async (id, returnReason) => {
  const response = await api.post(
    `/user/orders/${id}/return`,
    { returnReason },
    getAuthConfig(),
  );

  return response.data;
};
