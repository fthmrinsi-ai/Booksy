import axios from "axios";

const API_URL = "http://localhost:5000/api/user/products";

export const getProducts = async () => {
  const response = await axios.get(API_URL);

  return response.data;
};

export const getProduct = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`);

  return response.data;
};
export const getBestsellers = async () => {
  const response = await axios.get(`${API_URL}/bestsellers`);
  return response.data;
};
