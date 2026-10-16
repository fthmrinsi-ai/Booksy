import api from "./api";

export const getOrders = async () => {
  const token = localStorage.getItem("adminToken");

  const response = await api.get("/admin/orders", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const token = localStorage.getItem("adminToken");

  const response = await api.put(
    `/admin/orders/${id}/status`,
    { status },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
