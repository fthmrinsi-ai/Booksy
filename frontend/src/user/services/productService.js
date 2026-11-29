import api from "./api";

export const getProducts = async () => {
  const response = await api.get("/user/products");
  return response.data;
};

export const getProduct = async (id) => {
  const response = await api.get(`/user/products/${id}`);
  return response.data;
};

export const getBestsellers = async () => {
  const response = await api.get("/user/products/bestsellers");
  return response.data;
};
