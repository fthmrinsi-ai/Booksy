import api from "./api";

// GET CATEGORIES
export const getCategories = async ({
  page = 1,
  limit = 5,
  search = "",
} = {}) => {
  const response = await api.get("/admin/categories", {
    params: { page, limit, search },
  });

  return response.data;
};

// GET SINGLE CATEGORY
export const getCategory = async (id) => {
  const response = await api.get(`/admin/categories/${id}`);
  return response.data;
};

// CREATE CATEGORY
export const createCategory = async (categoryData) => {
  const response = await api.post("/admin/categories", categoryData);
  return response.data;
};

// UPDATE CATEGORY
export const updateCategory = async (id, categoryData) => {
  const response = await api.put(`/admin/categories/${id}`, categoryData);
  return response.data;
};

// DELETE CATEGORY
export const deleteCategory = async (id) => {
  const response = await api.delete(`/admin/categories/${id}`);
  return response.data;
};
