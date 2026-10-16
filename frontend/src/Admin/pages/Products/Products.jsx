import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import { Trash2 } from "lucide-react";
import DeleteModal from "../../components/DeleteModal/DeleteModal";
import { getProducts, deleteProduct } from "../../services/productService";
import "./Products.css";

const PRODUCTS_PER_PAGE = 10;

const Products = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    type: "confirm",
    id: null,
    itemName: "product",
  });

  const [deleteLoading, setDeleteLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  // Filters
  const [selectedCategory, setSelectedCategory] = useState("All Categories");

  const [selectedStockStatus, setSelectedStockStatus] =
    useState("All Stock Status");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // ========================================
  // LOAD PRODUCTS
  // ========================================

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getProducts();

      setProducts(response.products || []);
    } catch (error) {
      console.error("Load Products Error:", error);

      setError(error.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // ========================================
  // CATEGORY OPTIONS
  // ========================================

  const categories = useMemo(() => {
    const categoryList = products
      .map((product) => product.category)
      .filter(Boolean);

    return [...new Set(categoryList)];
  }, [products]);

  // ========================================
  // FILTER PRODUCTS
  // ========================================
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Category filter
    if (selectedCategory !== "All Categories") {
      result = result.filter(
        (product) => product.category === selectedCategory,
      );
    }

    // Stock status filter
    if (selectedStockStatus === "In Stock") {
      result = result.filter(
        (product) => Number(product.stockQuantity || 0) > 10,
      );
    }

    if (selectedStockStatus === "Low Stock") {
      result = result.filter((product) => {
        const stock = Number(product.stockQuantity || 0);

        return stock > 0 && stock <= 10;
      });
    }

    if (selectedStockStatus === "Out of Stock") {
      result = result.filter(
        (product) => Number(product.stockQuantity || 0) <= 0,
      );
    }

    // Search filter
    if (searchTerm.trim() !== "") {
      const search = searchTerm.toLowerCase().trim();

      result = result.filter((product) => {
        return (
          product.title?.toLowerCase().includes(search) ||
          product.author?.toLowerCase().includes(search) ||
          product.isbn?.toLowerCase().includes(search) ||
          product.category?.toLowerCase().includes(search)
        );
      });
    }

    return result;
  }, [products, selectedCategory, selectedStockStatus, searchTerm]);
  // ========================================
  // PAGINATION
  // ========================================

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE,
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedStockStatus]);

  // ========================================
  // DELETE PRODUCT
  // ========================================

  const handleDelete = (id) => {
    setDeleteModal({
      isOpen: true,
      type: "confirm",
      id,
      itemName: "product",
    });
  };

  const confirmDelete = async () => {
    try {
      setDeleteLoading(true);

      await deleteProduct(deleteModal.id);

      // Refresh products after successful deletion
      const response = await getProducts();
      const updatedProducts = response.products || [];
      setProducts(updatedProducts);

      // Keep the current page valid after deletion
      const remainingFilteredCount = updatedProducts.filter((product) => {
        const matchesCategory =
          selectedCategory === "All Categories" ||
          product.category === selectedCategory;

        const stock = Number(product.stockQuantity || 0);

        const matchesStock =
          selectedStockStatus === "All Stock Status" ||
          (selectedStockStatus === "In Stock" && stock > 10) ||
          (selectedStockStatus === "Low Stock" && stock > 0 && stock <= 10) ||
          (selectedStockStatus === "Out of Stock" && stock <= 0);

        const search = searchTerm.trim().toLowerCase();

        const matchesSearch =
          !search ||
          product.title?.toLowerCase().includes(search) ||
          product.author?.toLowerCase().includes(search) ||
          product.isbn?.toLowerCase().includes(search) ||
          product.category?.toLowerCase().includes(search);

        return matchesCategory && matchesStock && matchesSearch;
      }).length;

      const lastPage = Math.max(
        1,
        Math.ceil(remainingFilteredCount / PRODUCTS_PER_PAGE),
      );

      setCurrentPage((previous) => Math.min(previous, lastPage));

      setDeleteModal((previous) => ({
        ...previous,
        type: "success",
      }));
    } catch (error) {
      console.error("Delete Product Error:", error);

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
      itemName: "product",
    });
  };

  // ========================================
  // STOCK STATUS
  // ========================================

  const getStockStatus = (stockQuantity) => {
    const stock = Number(stockQuantity || 0);

    if (stock <= 0) {
      return {
        label: "Out of Stock",
        className: "out-of-stock",
      };
    }

    if (stock <= 10) {
      return {
        label: "Low Stock",
        className: "low-stock",
      };
    }

    return {
      label: "In Stock",
      className: "in-stock",
    };
  };

  // ========================================
  // PRODUCT IMAGE
  // ========================================

  const getProductImage = (product) => {
    if (!product.images || product.images.length === 0) {
      return "";
    }

    return `http://localhost:5000${product.images[0]}`;
  };

  return (
    <div className="admin-layout">
      <AdminNavbar />

      <div className="admin-content-wrapper">
        <Sidebar />

        <main className="products-content">
          {/* ========================================
              HEADER
          ======================================== */}

          <div className="products-header">
            <div>
              <h1>Products</h1>

              <p>Manage your book catalog and inventory.</p>
            </div>

            <button
              className="add-product-button"
              onClick={() => navigate("/admin/products/add")}
            >
              + Add Product
            </button>
          </div>

          {/* ========================================
              ERROR
          ======================================== */}

          {error && (
            <div className="products-error">
              {error}

              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          {/* ========================================
              FILTERS
          ======================================== */}

          <div className="products-filter-bar">
            {/* CATEGORY */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All Categories">All Categories</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            {/* STOCK STATUS */}
            <select
              value={selectedStockStatus}
              onChange={(e) => setSelectedStockStatus(e.target.value)}
            >
              <option value="All Stock Status">All Stock Status</option>

              <option value="In Stock">In Stock</option>

              <option value="Low Stock">Low Stock</option>

              <option value="Out of Stock">Out of Stock</option>
            </select>
            <div className="product-search">
              <span className="search-icon">⌕</span>

              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>

          {/* ========================================
              TABLE
          ======================================== */}

          <div className="products-table-card">
            {loading ? (
              <div className="products-message">Loading products...</div>
            ) : paginatedProducts.length === 0 ? (
              <div className="products-message">
                <h3>No products found</h3>

                <p>Try changing your category or stock status filter.</p>
              </div>
            ) : (
              <table className="products-table">
                <thead>
                  <tr>
                    <th>BOOK</th>
                    <th>AUTHOR</th>
                    <th>CATEGORY</th>
                    <th>PRICE</th>
                    <th>STOCK STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedProducts.map((product) => {
                    const stockStatus = getStockStatus(product.stockQuantity);

                    return (
                      <tr key={product._id}>
                        {/* BOOK */}

                        <td>
                          <div className="product-book">
                            <div className="product-image">
                              {getProductImage(product) ? (
                                <img
                                  src={getProductImage(product)}
                                  alt={product.title}
                                />
                              ) : (
                                <span>📚</span>
                              )}
                            </div>

                            <span>{product.title}</span>
                          </div>
                        </td>

                        {/* AUTHOR */}

                        <td>{product.author}</td>

                        {/* CATEGORY */}

                        <td>
                          <span className="product-category">
                            {product.category}
                          </span>
                        </td>

                        {/* PRICE */}

                        <td>₹{product.price}</td>

                        {/* STOCK */}

                        <td>
                          <span
                            className={`product-stock-status ${stockStatus.className}`}
                          >
                            <span className="stock-dot">•</span>

                            {stockStatus.label}
                          </span>
                        </td>

                        {/* ACTIONS */}

                        <td>
                          <div className="product-actions">
                            {/* VIEW */}

                            <button
                              title="View"
                              onClick={() =>
                                navigate(`/admin/products/${product._id}`)
                              }
                            >
                              ◉
                            </button>

                            {/* EDIT */}

                            <button
                              title="Edit"
                              onClick={() =>
                                navigate(`/admin/products/${product._id}/edit`)
                              }
                            >
                              ✎
                            </button>

                            {/* DELETE */}
                            <button
                              type="button"
                              className="delete-button"
                              onClick={() => handleDelete(product._id)}
                              title="Delete"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {/* ========================================
                PAGINATION
            ======================================== */}

            {!loading && filteredProducts.length > 0 && (
              <div className="products-pagination">
                <span>
                  Showing {(currentPage - 1) * PRODUCTS_PER_PAGE + 1} to{" "}
                  {Math.min(
                    currentPage * PRODUCTS_PER_PAGE,
                    filteredProducts.length,
                  )}{" "}
                  of {filteredProducts.length} products
                </span>

                <div className="pagination-buttons">
                  {/* PREVIOUS */}

                  <button
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((page) => Math.max(page - 1, 1))
                    }
                  >
                    ‹
                  </button>

                  {/* PAGE NUMBERS */}

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1,
                  ).map((page) => (
                    <button
                      key={page}
                      className={currentPage === page ? "active" : ""}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}

                  {/* NEXT */}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() =>
                      setCurrentPage((page) => Math.min(page + 1, totalPages))
                    }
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

export default Products;
