import api from "./api";

// GET PRODUCTS
/*export const getProducts = async () => {
  const response = await api.get("/admin/products");
  return response.data;
};*/ export const getProducts = async () => {
  const token = localStorage.getItem("adminToken");

  console.log("PRODUCTS TOKEN CHECK:", {
    tokenExists: !!token,
    tokenLength: token?.length,
  });

  const response = await api.get("/admin/products", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// GET SINGLE PRODUCT
export const getProduct = async (id) => {
  const response = await api.get(`/admin/products/${id}`);
  return response.data;
};

// CREATE PRODUCT
export const createProduct = async (formData) => {
  const response = await api.post("/admin/products", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

// UPDATE PRODUCT
export const updateProduct = async (id, formData) => {
  const response = await api.put(`/admin/products/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

// SOFT DELETE
export const deleteProduct = async (id) => {
  const response = await api.delete(`/admin/products/${id}`);
  return response.data;
};
