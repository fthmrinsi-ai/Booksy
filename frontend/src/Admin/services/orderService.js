import api from "./api";

const getAdminAuthConfig = () => {
  const token = localStorage.getItem("adminToken");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const getOrders = async (filters = {}) => {
  const response = await api.get("/admin/orders", {
    ...getAdminAuthConfig(),
    params: filters,
  });

  return response.data;
};

export const getOrderById = async (id) => {
  const response = await api.get(`/admin/orders/${id}`, getAdminAuthConfig());

  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await api.put(
    `/admin/orders/${id}/status`,
    { status },
    getAdminAuthConfig(),
  );

  return response.data;
};

export const updateReturnStatus = async (id, returnStatus) => {
  const response = await api.put(
    `/admin/orders/${id}/return-status`,
    { returnStatus },
    getAdminAuthConfig(),
  );

  return response.data;
};
