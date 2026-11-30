import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import {
  Trash2,
  Download,
  ChevronDown,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import DeleteModal from "../../components/DeleteModal/DeleteModal";
import { getProducts, deleteProduct } from "../../services/productService";
import "./Products.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const PRODUCTS_PER_PAGE = 10;

const Products = () => {
  const navigate = useNavigate();
  const exportRef = useRef(null);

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
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedStockStatus, setSelectedStockStatus] =
    useState("All Stock Status");
  const [currentPage, setCurrentPage] = useState(1);
  const [showExportMenu, setShowExportMenu] = useState(false);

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

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportRef.current && !exportRef.current.contains(event.target)) {
        setShowExportMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const categories = useMemo(() => {
    const categoryList = products
      .map((product) => product.category)
      .filter(Boolean);

    return [...new Set(categoryList)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "All Categories") {
      result = result.filter(
        (product) => product.category === selectedCategory,
      );
    }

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

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedStockStatus]);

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

      const response = await getProducts();
      const updatedProducts = response.products || [];
      setProducts(updatedProducts);

      const search = searchTerm.trim().toLowerCase();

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

  const getProductImage = (product) => {
    const image = product?.images?.[0];

    if (!image) return "";

    if (
      image.startsWith("http://localhost:5000") ||
      image.startsWith("http://127.0.0.1:5000")
    ) {
      return image.replace(
        /^http:\/\/(localhost|127\.0\.0\.1):5000/,
        API_BASE_URL,
      );
    }

    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }

    return `${API_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  const getExportData = () => {
    return filteredProducts.map((product) => ({
      "Book Title": product.title || "",
      Author: product.author || "",
      ISBN: product.isbn || "",
      Category: product.category || "",
      "Price (INR)": Number(product.price || 0),
      "Stock Quantity": Number(product.stockQuantity || 0),
      "Stock Status": getStockStatus(product.stockQuantity).label,
    }));
  };

  const handleExport = (format) => {
    const exportData = getExportData();

    if (exportData.length === 0) {
      setShowExportMenu(false);
      return;
    }

    const date = new Date().toISOString().slice(0, 10);

    if (format === "excel") {
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(workbook, worksheet, "Products");
      XLSX.writeFile(workbook, `Booksy_Products_${date}.xlsx`);
    }

    if (format === "csv") {
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const csv = XLSX.utils.sheet_to_csv(worksheet);
      const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `Booksy_Products_${date}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    if (format === "pdf") {
      const doc = new jsPDF("landscape", "mm", "a4");

      doc.setFontSize(18);
      doc.setTextColor(0, 59, 47);
      doc.text("Booksy - Products Report", 14, 18);

      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generated on: ${date}`, 14, 25);
      doc.text(`Total products: ${exportData.length}`, 14, 31);

      autoTable(doc, {
        startY: 38,
        head: [Object.keys(exportData[0])],
        body: exportData.map((item) => Object.values(item)),
        theme: "grid",
        styles: {
          fontSize: 8,
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [0, 59, 47],
          textColor: 255,
          fontStyle: "bold",
        },
        alternateRowStyles: {
          fillColor: [245, 247, 244],
        },
      });

      doc.save(`Booksy_Products_${date}.pdf`);
    }

    setShowExportMenu(false);
  };

  return (
    <div className="admin-layout">
      <AdminNavbar />

      <div className="admin-content-wrapper">
        <Sidebar />

        <main className="products-content">
          <div className="products-header">
            <div>
              <h1>Products</h1>
              <p>Manage your book catalog and inventory.</p>
            </div>

            <div className="products-header-actions">
              <div className="products-export" ref={exportRef}>
                <button
                  type="button"
                  className="products-export-button"
                  onClick={() => setShowExportMenu((previous) => !previous)}
                >
                  <Download size={16} />
                  Export
                  <ChevronDown size={15} />
                </button>

                {showExportMenu && (
                  <div className="products-export-menu">
                    <button type="button" onClick={() => handleExport("excel")}>
                      <FileSpreadsheet size={16} />
                      Export as Excel
                    </button>

                    <button type="button" onClick={() => handleExport("csv")}>
                      <FileText size={16} />
                      Export as CSV
                    </button>

                    <button type="button" onClick={() => handleExport("pdf")}>
                      <FileText size={16} />
                      Export as PDF
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="add-product-button"
                onClick={() => navigate("/admin/products/add")}
              >
                + Add Product
              </button>
            </div>
          </div>

          {error && (
            <div className="products-error">
              <span>{error}</span>
              <button type="button" onClick={() => setError("")}>
                ×
              </button>
            </div>
          )}

          <div className="products-filter-bar">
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

          <div className="products-table-card">
            {loading ? (
              <div className="products-message">Loading products...</div>
            ) : paginatedProducts.length === 0 ? (
              <div className="products-message">
                <h3>No products found</h3>
                <p>Try changing your category or stock status filter.</p>
              </div>
            ) : (
              <div className="products-table-wrapper">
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
                              <span title={product.title}>{product.title}</span>
                            </div>
                          </td>

                          <td>{product.author}</td>

                          <td>
                            <span className="product-category">
                              {product.category}
                            </span>
                          </td>

                          <td>₹{product.price}</td>

                          <td>
                            <span
                              className={`product-stock-status ${stockStatus.className}`}
                            >
                              <span className="stock-dot" />
                              {stockStatus.label}
                            </span>
                          </td>

                          <td>
                            <div className="product-actions">
                              <button
                                type="button"
                                title="View"
                                onClick={() =>
                                  navigate(`/admin/products/${product._id}`)
                                }
                              >
                                ◉
                              </button>

                              <button
                                type="button"
                                title="Edit"
                                onClick={() =>
                                  navigate(
                                    `/admin/products/${product._id}/edit`,
                                  )
                                }
                              >
                                ✎
                              </button>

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
              </div>
            )}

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
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((page) => Math.max(page - 1, 1))
                    }
                  >
                    ‹
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1,
                  ).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={currentPage === page ? "active" : ""}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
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
