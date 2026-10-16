import { useEffect, useMemo, useState } from "react";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import { getInventory, updateStock } from "../../services/inventoryService";
import "./Inventory.css";

const ITEMS_PER_PAGE = 10;

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState({
    totalProducts: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [sortBy, setSortBy] = useState("name");

  const [currentPage, setCurrentPage] = useState(1);

  // Selected product
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Stock adjustment
  const [adjustmentType, setAdjustmentType] = useState("add");
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("Restock");
  const [notes, setNotes] = useState("");

  const [updating, setUpdating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // LOAD INVENTORY

  const loadInventory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getInventory();

      setProducts(response.inventory || []);

      setSummary(
        response.summary || {
          totalProducts: 0,
          lowStockProducts: 0,
          outOfStockProducts: 0,
        },
      );
    } catch (error) {
      console.error("Load Inventory Error:", error);

      setError(error.response?.data?.message || "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  // CATEGORIES

  const categories = useMemo(() => {
    const categoryNames = products
      .map((product) => product.category)
      .filter(Boolean);

    return ["All Categories", ...new Set(categoryNames)];
  }, [products]);

  // FILTER PRODUCTS

  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search
    if (search.trim()) {
      const searchValue = search.toLowerCase();

      result = result.filter((product) => {
        return (
          product.title?.toLowerCase().includes(searchValue) ||
          product.isbn?.toLowerCase().includes(searchValue)
        );
      });
    }

    // Status
    if (statusFilter === "In Stock") {
      result = result.filter((product) => product.stockQuantity > 10);
    }

    if (statusFilter === "Low Stock") {
      result = result.filter(
        (product) => product.stockQuantity > 0 && product.stockQuantity <= 10,
      );
    }

    if (statusFilter === "Out of Stock") {
      result = result.filter((product) => product.stockQuantity <= 0);
    }

    // Category
    if (categoryFilter !== "All Categories") {
      result = result.filter((product) => product.category === categoryFilter);
    }

    // Sort
    if (sortBy === "name") {
      result.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    }

    if (sortBy === "stock-low") {
      result.sort((a, b) => (a.stockQuantity || 0) - (b.stockQuantity || 0));
    }

    if (sortBy === "stock-high") {
      result.sort((a, b) => (b.stockQuantity || 0) - (a.stockQuantity || 0));
    }

    return result;
  }, [products, search, statusFilter, categoryFilter, sortBy]);

  // PAGINATION

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, categoryFilter, sortBy]);

  // STOCK STATUS

  const getStockStatus = (stock) => {
    if (stock <= 0) {
      return {
        label: "Out of Stock",
        className: "out-stock",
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

  // SELECT PRODUCT

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setAdjustmentType("add");
    setQuantity(1);
    setReason("Restock");
    setNotes("");
    setSuccessMessage("");
  };

  // UPDATE STOCK

  const handleStockUpdate = async () => {
    if (!selectedProduct) {
      setError("Please select a product.");
      return;
    }

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount <= 0) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    if (adjustmentType === "remove" && amount > selectedProduct.stockQuantity) {
      setError("Cannot remove more stock than currently available.");
      return;
    }

    try {
      setUpdating(true);
      setError("");
      setSuccessMessage("");

      const response = await updateStock(selectedProduct._id, {
        adjustmentType,
        quantity: amount,
        reason,
        notes,
      });

      const updatedStock = response.product.stockQuantity;

      setProducts((previousProducts) =>
        previousProducts.map((product) =>
          product._id === selectedProduct._id
            ? {
                ...product,
                stockQuantity: updatedStock,
              }
            : product,
        ),
      );

      setSelectedProduct((previous) => ({
        ...previous,
        stockQuantity: updatedStock,
      }));

      setSuccessMessage("Stock updated successfully.");

      setQuantity(1);

      // Reload summary values
      await loadInventory();
    } catch (error) {
      console.error("Stock Update Error:", error);

      setError(error.response?.data?.message || "Failed to update stock");
    } finally {
      setUpdating(false);
    }
  };

  // IMAGE

  const getProductImage = (product) => {
    if (!product?.images?.length) {
      return "";
    }

    return `http://localhost:5000${product.images[0]}`;
  };

  return (
    <div className="admin-layout">
      <AdminNavbar />

      <div className="admin-content-wrapper">
        <Sidebar />

        <main className="inventory-content">
          {/* 
              HEADER
        */}

          <div className="inventory-header">
            <div>
              <h1>Inventory Management</h1>

              <p>Monitor stock levels and manage inventory.</p>
            </div>
          </div>

          {/* 
              ERROR / SUCCESS
           */}

          {error && (
            <div className="inventory-message error">
              {error}
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          {successMessage && (
            <div className="inventory-message success">
              {successMessage}
              <button onClick={() => setSuccessMessage("")}>×</button>
            </div>
          )}

          {/* =====================================
              SUMMARY CARDS
          ====================================== */}

          <div className="inventory-summary">
            <div className="inventory-summary-card">
              <div>
                <span>Total Products</span>
                <strong>{summary.totalProducts.toLocaleString()}</strong>
              </div>

              <div className="summary-icon total">📦</div>
            </div>

            <div className="inventory-summary-card">
              <div>
                <span>Low Stock</span>
                <strong>{summary.lowStockProducts}</strong>
              </div>

              <div className="summary-icon warning">⚠</div>
            </div>

            <div className="inventory-summary-card">
              <div>
                <span>Out of Stock</span>
                <strong>{summary.outOfStockProducts}</strong>
              </div>

              <div className="summary-icon danger">!</div>
            </div>

            <div className="inventory-summary-card">
              <div>
                <span>In Stock</span>
                <strong>
                  {Math.max(
                    summary.totalProducts - summary.outOfStockProducts,
                    0,
                  )}
                </strong>
              </div>

              <div className="summary-icon success">✓</div>
            </div>
          </div>

          {/* =====================================
              MAIN INVENTORY AREA
          ====================================== */}

          <div className="inventory-main">
            {/* LEFT SIDE */}

            <section className="inventory-list-card">
              <div className="inventory-list-header">
                <h2>Inventory List</h2>

                <div className="inventory-search-area">
                  <div className="inventory-search">
                    <span>⌕</span>

                    <input
                      type="text"
                      placeholder="Search by product or SKU..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option>All Status</option>
                    <option>In Stock</option>
                    <option>Low Stock</option>
                    <option>Out of Stock</option>
                  </select>
                </div>
              </div>

              {/* TABLE */}

              {loading ? (
                <div className="inventory-empty">Loading inventory...</div>
              ) : paginatedProducts.length === 0 ? (
                <div className="inventory-empty">
                  <h3>No products found</h3>
                  <p>Try changing your search or filters.</p>
                </div>
              ) : (
                <div className="inventory-table-wrapper">
                  <table className="inventory-table">
                    <thead>
                      <tr>
                        <th>PRODUCT</th>
                        <th>SKU</th>
                        <th>STOCK LEVEL</th>
                        <th>STATUS</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>

                    <tbody>
                      {paginatedProducts.map((product) => {
                        const stock = product.stockQuantity || 0;

                        const status = getStockStatus(stock);

                        return (
                          <tr key={product._id}>
                            {/* PRODUCT */}

                            <td>
                              <div className="inventory-product">
                                <div className="inventory-product-image">
                                  {getProductImage(product) ? (
                                    <img
                                      src={getProductImage(product)}
                                      alt={product.title}
                                    />
                                  ) : (
                                    <span>📚</span>
                                  )}
                                </div>

                                <div>
                                  <strong>{product.title}</strong>

                                  <small>{product.category || "Book"}</small>
                                </div>
                              </div>
                            </td>

                            {/* SKU */}

                            <td>
                              <span className="inventory-sku">
                                {product.isbn ||
                                  product._id.slice(-8).toUpperCase()}
                              </span>
                            </td>

                            {/* STOCK */}

                            <td>
                              <div className="stock-level">
                                <div className="stock-number">
                                  <strong>{stock}</strong>

                                  <span>/ 200</span>
                                </div>

                                <div className="stock-bar">
                                  <span
                                    className={status.className}
                                    style={{
                                      width: `${Math.min(
                                        (stock / 200) * 100,
                                        100,
                                      )}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            </td>

                            {/* STATUS */}

                            <td>
                              <span
                                className={`stock-status ${status.className}`}
                              >
                                {status.label}
                              </span>
                            </td>

                            {/* ACTION */}

                            <td>
                              <button
                                className="inventory-update-button"
                                onClick={() => handleSelectProduct(product)}
                              >
                                Update
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* PAGINATION */}

              {!loading && filteredProducts.length > 0 && (
                <div className="inventory-pagination">
                  <span>
                    Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
                    {Math.min(
                      currentPage * ITEMS_PER_PAGE,
                      filteredProducts.length,
                    )}{" "}
                    of {filteredProducts.length} products
                  </span>

                  <div className="pagination-buttons">
                    <button
                      disabled={currentPage === 1}
                      onClick={() =>
                        setCurrentPage((page) => Math.max(page - 1, 1))
                      }
                    >
                      ‹
                    </button>

                    {Array.from(
                      {
                        length: Math.min(totalPages, 5),
                      },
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
            </section>

            {/* =====================================
                ADJUST STOCK
            ====================================== */}

            <aside className="adjust-stock-card">
              <h2>Adjust Stock</h2>

              {selectedProduct ? (
                <>
                  {/* SELECTED PRODUCT */}

                  <div className="selected-inventory-product">
                    <div className="selected-product-image">
                      {getProductImage(selectedProduct) ? (
                        <img
                          src={getProductImage(selectedProduct)}
                          alt={selectedProduct.title}
                        />
                      ) : (
                        <span>📚</span>
                      )}
                    </div>

                    <div>
                      <strong>{selectedProduct.title}</strong>

                      <small>Current: {selectedProduct.stockQuantity}</small>
                    </div>
                  </div>

                  {/* ADJUSTMENT TYPE */}

                  <label>Adjustment Type</label>

                  <div className="adjustment-buttons">
                    <button
                      className={adjustmentType === "add" ? "active" : ""}
                      onClick={() => setAdjustmentType("add")}
                    >
                      Add
                    </button>

                    <button
                      className={
                        adjustmentType === "remove" ? "active remove" : ""
                      }
                      onClick={() => setAdjustmentType("remove")}
                    >
                      Remove
                    </button>

                    <button
                      className={adjustmentType === "set" ? "active" : ""}
                      onClick={() => setAdjustmentType("set")}
                    >
                      Set
                    </button>
                  </div>

                  {/* QUANTITY */}

                  <label htmlFor="inventory-quantity">Quantity</label>

                  <input
                    id="inventory-quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />

                  {/* REASON */}

                  <label htmlFor="inventory-reason">Reason</label>

                  <select
                    id="inventory-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  >
                    <option value="Restock">Restock</option>

                    <option value="Damaged">Damaged</option>

                    <option value="Correction">Stock Correction</option>

                    <option value="Return">Customer Return</option>

                    <option value="Other">Other</option>
                  </select>

                  {/* NOTES */}

                  <label htmlFor="inventory-notes">Notes (Optional)</label>

                  <textarea
                    id="inventory-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add a note..."
                    rows="4"
                  />

                  {/* CONFIRM */}

                  <button
                    className="confirm-stock-button"
                    onClick={handleStockUpdate}
                    disabled={updating}
                  >
                    {updating ? "Updating..." : "Confirm Adjustment"}
                  </button>
                </>
              ) : (
                <div className="select-product-message">
                  <div>📦</div>

                  <h3>Select a product</h3>

                  <p>Click Update on any product to adjust its stock.</p>
                </div>
              )}
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Inventory;
