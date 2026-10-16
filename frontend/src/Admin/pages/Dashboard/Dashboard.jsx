import { useEffect, useState } from "react";
import axios from "axios";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import "./Dashboard.css";

const API_URL = "http://localhost:5000/api/admin/dashboard";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const formatShortDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

const getStatusClass = (status) => {
  const value = (status || "").toLowerCase();

  if (value === "delivered") return "delivered";
  if (value === "shipped" || value === "out for delivery") return "shipped";
  if (value === "pending") return "pending";
  if (value === "cancelled") return "cancelled";

  return "processing";
};

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("adminToken");

        const response = await axios.get(API_URL, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (!response.data.success) {
          throw new Error(response.data.message || "Unable to load dashboard");
        }

        setDashboard(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load dashboard data.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const stats = dashboard?.stats || {};
  const recentOrders = dashboard?.recentOrders || [];
  const topSellingBooks = dashboard?.topSellingBooks || [];
  const lowStockBooks = dashboard?.lowStockBooks || [];

  return (
    <div className="admin-dashboard">
      <AdminNavbar />
      <Sidebar />

      <main className="dashboard-content">
        <div className="dashboard-header">
          <div>
            <h1>Dashboard Overview</h1>
            <p>
              Welcome back, here's what's happening with your Booksy store
              today.
            </p>
          </div>

          <span className="dashboard-date">{formatDate(new Date())}</span>
        </div>

        {error && (
          <div className="dashboard-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <section className="dashboard-stats">
          <div className="dashboard-stat-card">
            <div className="stat-top">
              <span className="stat-icon">₹</span>
            </div>
            <p>Total Revenue</p>
            <h2>
              {loading ? "Loading..." : formatCurrency(stats.totalRevenue)}
            </h2>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-top">
              <span className="stat-icon">▣</span>
            </div>
            <p>Total Orders</p>
            <h2>
              {loading
                ? "Loading..."
                : Number(stats.totalOrders || 0).toLocaleString("en-IN")}
            </h2>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-top">
              <span className="stat-icon">♙</span>
            </div>
            <p>Total Customers</p>
            <h2>
              {loading
                ? "Loading..."
                : Number(stats.totalCustomers || 0).toLocaleString("en-IN")}
            </h2>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-top">
              <span className="stat-icon">◈</span>
            </div>
            <p>Total Books</p>
            <h2>
              {loading
                ? "Loading..."
                : Number(stats.totalBooks || 0).toLocaleString("en-IN")}
            </h2>
          </div>
        </section>

        {/* Recent Orders and Inventory */}
        <section className="dashboard-main-grid">
          <div className="recent-orders">
            <div className="section-heading">
              <h2>Recent Orders</h2>
            </div>

            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Book</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5">Loading recent orders...</td>
                    </tr>
                  ) : recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan="5">No orders found.</td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => (
                      <tr key={order._id}>
                        <td>{order.orderId || order._id}</td>
                        <td>{order.customer || "Customer"}</td>
                        <td
                          className="dashboard-order-products"
                          title={order.products || ""}
                        >
                          {order.products || "No book details"}
                        </td>
                        <td className="order-price">
                          {formatCurrency(order.total)}
                        </td>
                        <td>
                          <span
                            className={`order-status ${getStatusClass(
                              order.status,
                            )}`}
                          >
                            {order.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="dashboard-right">
            {/* Top Selling Books */}
            <div className="top-selling">
              <div className="section-heading">
                <h2>Top Selling Books</h2>
              </div>

              {loading ? (
                <p className="dashboard-message">Loading books...</p>
              ) : topSellingBooks.length === 0 ? (
                <p className="dashboard-message">
                  No sales data available yet.
                </p>
              ) : (
                topSellingBooks.map((book, index) => (
                  <div className="selling-item" key={`${book.title}-${index}`}>
                    <div className="selling-book-info">
                      <span title={book.title}>{book.title}</span>
                      <small>{book.quantitySold} sold</small>
                    </div>

                    <div
                      className="selling-bar"
                      aria-label={`${book.title}: ${book.quantitySold} sold`}
                    >
                      <span
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, book.percentage || 0),
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Low Stock Alerts */}
            <div className="low-stock">
              <h2>⚠ Low Stock Alerts</h2>

              {loading ? (
                <p className="dashboard-message">Loading stock...</p>
              ) : lowStockBooks.length === 0 ? (
                <p className="dashboard-message">
                  No low-stock books right now.
                </p>
              ) : (
                lowStockBooks.map((book) => (
                  <div className="low-stock-item" key={book._id}>
                    <strong>{book.title}</strong>
                    <span>• {book.stockQuantity} left</span>
                    <small>
                      {book.isbn ? `ISBN: ${book.isbn}` : book.author || ""}
                    </small>
                  </div>
                ))
              )}
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
