import { useEffect, useMemo, useState } from "react";
import { Search, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/Sidebar/Sidebar";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import { getOrders, updateOrderStatus } from "../../services/orderService";

import "./Orders.css";

const Orders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const ordersPerPage = 5;

  // ==========================================
  // LOAD ORDERS FROM BACKEND
  // ==========================================

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getOrders();

        if (response.success) {
          setOrders(response.orders || []);
        } else {
          setError(response.message || "Unable to load orders.");
        }
      } catch (error) {
        console.error("Get admin orders error:", error);

        setError(error.response?.data?.message || "Unable to load orders.");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  // ==========================================
  // STATUS OPTIONS
  // ==========================================

  const statusOptions = [
    "All",
    "Pending",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];

  // ==========================================
  // FILTER + SEARCH + SORT
  // ==========================================

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    // SEARCH
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase().trim();

      result = result.filter((order) => {
        return (
          order.orderId?.toLowerCase().includes(search) ||
          order.user?.name?.toLowerCase().includes(search) ||
          order.user?.email?.toLowerCase().includes(search)
        );
      });
    }

    // STATUS FILTER
    if (statusFilter !== "All") {
      result = result.filter((order) => order.status === statusFilter);
    }

    // SORT
    result.sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }

      if (sortBy === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      if (sortBy === "amount-high") {
        return Number(b.total || 0) - Number(a.total || 0);
      }

      if (sortBy === "amount-low") {
        return Number(a.total || 0) - Number(b.total || 0);
      }

      return 0;
    });

    return result;
  }, [orders, searchTerm, statusFilter, sortBy]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

  const startIndex = (currentPage - 1) * ordersPerPage;

  const currentOrders = filteredOrders.slice(
    startIndex,
    startIndex + ordersPerPage,
  );

  // ==========================================
  // RESET PAGE WHEN FILTER CHANGES
  // ==========================================

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, sortBy]);

  // ==========================================
  // CHANGE ORDER STATUS
  // ==========================================

  const handleStatusChange = async (id, newStatus) => {
    try {
      setError("");

      const response = await updateOrderStatus(id, newStatus);

      if (response.success) {
        setOrders((previousOrders) =>
          previousOrders.map((order) =>
            order._id === id
              ? {
                  ...order,
                  status: newStatus,
                }
              : order,
          ),
        );
      } else {
        setError(response.message || "Unable to update order status.");
      }
    } catch (error) {
      console.error("Update order status error:", error);

      setError(
        error.response?.data?.message || "Unable to update order status.",
      );
    }
  };

  // ==========================================
  // CLEAR FILTERS
  // ==========================================

  const handleClearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setSortBy("newest");
    setCurrentPage(1);
  };

  // ==========================================
  // CHECK FILTERS
  // ==========================================

  const hasFilters =
    searchTerm || statusFilter !== "All" || sortBy !== "newest";

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ==========================================
  // STATUS CLASS
  // ==========================================

  const getStatusClass = (status) => {
    switch (status) {
      case "Pending":
        return "admin-order-status pending";

      case "Shipped":
        return "admin-order-status shipped";

      case "Out for Delivery":
        return "admin-order-status out-delivery";

      case "Delivered":
        return "admin-order-status delivered";

      case "Cancelled":
        return "admin-order-status cancelled";

      default:
        return "admin-order-status";
    }
  };

  return (
    <div className="admin-orders-page">
      {/* SIDEBAR */}
      <Sidebar />

      {/* NAVBAR */}
      <AdminNavbar />

      {/* MAIN */}
      <main className="admin-orders-main">
        {/* HEADER */}
        <div className="admin-orders-header">
          <div>
            <h1>Orders</h1>
            <p>View, track, and manage all customer orders.</p>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="admin-orders-filter">
          {/* SEARCH */}
          <div className="admin-order-search">
            <Search size={16} />

            <input
              type="text"
              placeholder="Search by Order ID or Customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* STATUS FILTER */}
          <div className="admin-order-filter-control">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status === "All" ? "All Orders" : status}
                </option>
              ))}
            </select>
          </div>

          {/* SORT */}
          <div className="admin-order-filter-control">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="newest">Newest First</option>

              <option value="oldest">Oldest First</option>

              <option value="amount-high">Amount: High to Low</option>

              <option value="amount-low">Amount: Low to High</option>
            </select>
          </div>

          {/* CLEAR */}
          {hasFilters && (
            <button
              type="button"
              className="clear-order-filters"
              onClick={handleClearFilters}
            >
              <X size={14} />
              Clear
            </button>
          )}
        </div>

        {/* ERROR */}
        {error && <div className="admin-orders-empty">{error}</div>}

        {/* TABLE */}
        <div className="admin-orders-table-container">
          {loading ? (
            <div className="admin-orders-empty">Loading orders...</div>
          ) : currentOrders.length === 0 ? (
            <div className="admin-orders-empty">
              <h3>No orders found</h3>

              <p>Try changing your search or filters.</p>
            </div>
          ) : (
            <>
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>CUSTOMER</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>PAYMENT</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {currentOrders.map((order) => (
                    <tr key={order._id}>
                      {/* ORDER ID */}
                      <td>
                        <span className="admin-order-id">#{order.orderId}</span>
                      </td>

                      {/* CUSTOMER */}
                      <td>
                        <div className="admin-order-customer">
                          <div className="admin-order-avatar">
                            {order.user?.name?.charAt(0)?.toUpperCase() || "U"}
                          </div>

                          <div>
                            <strong>
                              {order.user?.name || "Unknown User"}
                            </strong>

                            <span>{order.user?.email || "No email"}</span>
                          </div>
                        </div>
                      </td>

                      {/* DATE */}
                      <td>
                        <span className="admin-order-date">
                          {formatDate(order.createdAt)}
                        </span>
                      </td>

                      {/* AMOUNT */}
                      <td>
                        <strong className="admin-order-amount">
                          ₹{Number(order.total || 0).toFixed(2)}
                        </strong>
                      </td>

                      {/* PAYMENT */}
                      <td>
                        <span
                          className={
                            order.paymentStatus === "Paid"
                              ? "payment-status paid"
                              : "payment-status pending"
                          }
                        >
                          {order.paymentStatus}
                        </span>
                      </td>

                      {/* STATUS */}
                      <td>
                        <select
                          className={getStatusClass(order.status)}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order._id, e.target.value)
                          }
                        >
                          <option value="Pending">Pending</option>

                          <option value="Shipped">Shipped</option>

                          <option value="Out for Delivery">
                            Out for Delivery
                          </option>

                          <option value="Delivered">Delivered</option>

                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>

                      {/* ACTION */}
                      <td>
                        <button
                          type="button"
                          className="admin-view-order-btn"
                          onClick={() => navigate(`/admin/orders/${order._id}`)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* PAGINATION */}
              <div className="admin-orders-pagination">
                <span>
                  Showing {filteredOrders.length === 0 ? 0 : startIndex + 1} to{" "}
                  {Math.min(startIndex + ordersPerPage, filteredOrders.length)}{" "}
                  of {filteredOrders.length} orders
                </span>

                <div className="admin-pagination-buttons">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((page) => Math.max(page - 1, 1))
                    }
                  >
                    <ChevronLeft size={14} />
                  </button>

                  {Array.from(
                    {
                      length: totalPages,
                    },
                    (_, index) => index + 1,
                  ).map((page) => (
                    <button
                      type="button"
                      key={page}
                      className={currentPage === page ? "active" : ""}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={currentPage === totalPages || totalPages === 0}
                    onClick={() =>
                      setCurrentPage((page) => Math.min(page + 1, totalPages))
                    }
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Orders;
