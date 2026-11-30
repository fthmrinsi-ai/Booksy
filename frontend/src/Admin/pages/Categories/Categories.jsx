import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import DeleteModal from "../../components/DeleteModal/DeleteModal";
import { getCategories, deleteCategory } from "../../services/categoryService";

import "./Categories.css";
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");
const Categories = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    type: "confirm",
    id: null,
    itemName: "category",
  });

  const [deleteLoading, setDeleteLoading] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCategories: 0,
    limit: 10,
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCategories({
        page,
        limit: 10,
        search,
      });

      setCategories(response.categories || []);
      console.log("Category image data:", response.categories);

      setPagination(
        response.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalCategories: 0,
          limit: 5,
        },
      );
    } catch (error) {
      console.error("Load Categories Error:", error);

      setError(error.response?.data?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadCategories();
  }, [page, search]);
  const handleDelete = (id) => {
    setDeleteModal({
      isOpen: true,
      type: "confirm",
      id,
      itemName: "category",
    });
  };

  const confirmDelete = async () => {
    try {
      setDeleteLoading(true);

      await deleteCategory(deleteModal.id);

      setDeleteModal((previous) => ({
        ...previous,
        type: "success",
      }));

      if (categories.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await loadCategories();
      }
    } catch (error) {
      console.error("Delete Category Error:", error);

      setDeleteModal((previous) => ({
        ...previous,
        type: "error",
      }));
    } finally {
      setDeleteLoading(false);
    }
  };

  const closeDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      type: "confirm",
      id: null,
      itemName: "category",
    });
  };
  return (
    <div className="admin-layout">
      <AdminNavbar />

      <div className="admin-content-wrapper">
        <Sidebar />

        <main className="categories-content">
          <div className="categories-header">
            <div>
              <h1>Category Management</h1>

              <p>Organize and manage your product categories.</p>
            </div>

            <button
              className="add-category-btn"
              onClick={() => navigate("/admin/categories/add")}
            >
              + Add Category
            </button>
          </div>

          <div className="category-toolbar">
            <div className="category-search-box">
              <span className="category-search-icon">⌕</span>
              <input
                type="text"
                className="category-search"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          {error && <div className="category-error">{error}</div>}

          <div className="category-table-card">
            {loading ? (
              <div className="category-message">Loading categories...</div>
            ) : categories.length === 0 ? (
              <div className="category-message">
                <h3>No categories found</h3>

                <p>Click "Add Category" to create your first category.</p>
              </div>
            ) : (
              <table className="category-table">
                <thead>
                  <tr>
                    <th>Category Name</th>
                    <th>Products</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {categories.map((category) => (
                    <tr key={category._id}>
                      <td>
                        <div className="category-name">
                          <div className="category-icon">
                            {category.coverImage ? (
                              <img
                                src={
                                  category.coverImage.startsWith("http")
                                    ? category.coverImage
                                    : `${API_BASE_URL}${category.coverImage}`
                                }
                                alt={category.name}
                              />
                            ) : (
                              "📚"
                            )}
                          </div>
                          <span>{category.name}</span>
                        </div>
                      </td>

                      <td>{category.productCount || 0} products</td>

                      <td>
                        <span
                          className={
                            category.isActive
                              ? "category-status active"
                              : "category-status inactive"
                          }
                        >
                          <span className="status-dot"></span>

                          {category.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="category-actions">
                          <button
                            className="edit-btn"
                            onClick={() =>
                              navigate(`/admin/categories/${category._id}/edit`)
                            }
                          >
                            ✎
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(category._id)}
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {pagination.totalCategories > 0 && (
              <div className="category-pagination">
                <span className="category-pagination-info">
                  Showing{" "}
                  {categories.length > 0
                    ? (page - 1) * pagination.limit + 1
                    : 0}
                  {"–"}
                  {(page - 1) * pagination.limit + categories.length} of{" "}
                  {pagination.totalCategories} categories
                </span>

                <div className="category-pagination-controls">
                  <button
                    type="button"
                    disabled={page <= 1 || loading}
                    onClick={() => setPage((previous) => previous - 1)}
                  >
                    ‹
                  </button>

                  <button
                    className="category-page-number"
                    type="button"
                    disabled
                  >
                    {pagination.currentPage}
                  </button>

                  <button
                    type="button"
                    disabled={page >= pagination.totalPages || loading}
                    onClick={() => setPage((previous) => previous + 1)}
                  >
                    ›
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
      <DeleteModal
        isOpen={deleteModal.isOpen}
        type={deleteModal.type}
        itemName={deleteModal.itemName}
        loading={deleteLoading}
        onCancel={closeDeleteModal}
        onConfirm={confirmDelete}
        onClose={closeDeleteModal}
      />
    </div>
  );
};

export default Categories;
