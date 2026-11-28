import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  Phone,
  UserRound,
  ShoppingBag,
  CalendarDays,
  MapPin,
  Package,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { getUserDetails } from "../../services/userService";

import Sidebar from "../../components/Sidebar/Sidebar";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";

import "./UserDetails.css";

const ORDERS_PER_PAGE = 10;

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const loadUserDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getUserDetails(id);

        if (response.success) {
          setUser(response.user);
          setOrders(response.orders || []);
          setCurrentPage(1);
        } else {
          setError(response.message || "Unable to load customer details");
        }
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to load customer details",
        );
      } finally {
        setLoading(false);
      }
    };

    loadUserDetails();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const getStatusClass = (status) => {
    return status?.toLowerCase().replace(/\s+/g, "-") || "pending";
  };

  const totalSpent = orders.reduce(
    (total, order) =>
      order.status === "Cancelled" ? total : total + (order.total || 0),
    0,
  );

  const totalBooks = orders.reduce(
    (total, order) =>
      total +
      (order.items || []).reduce(
        (itemTotal, item) => itemTotal + (item.quantity || 0),
        0,
      ),
    0,
  );

  const totalPages = Math.ceil(orders.length / ORDERS_PER_PAGE);

  const startIndex = (currentPage - 1) * ORDERS_PER_PAGE;

  const currentOrders = orders.slice(startIndex, startIndex + ORDERS_PER_PAGE);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  if (loading) {
    return (
      <div className="admin-user-details-page">
        <Sidebar />
        <AdminNavbar />
        <main className="user-details-main">
          <div className="user-details-message">
            Loading customer details...
          </div>
        </main>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="admin-user-details-page">
        <Sidebar />
        <AdminNavbar />
        <main className="user-details-main">
          <div className="user-details-message error">
            <p>{error || "Customer not found"}</p>
            <button onClick={() => navigate("/admin/users")}>
              Back to Users
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-user-details-page">
      <Sidebar />
      <AdminNavbar />

      <main className="user-details-main">
        <div className="user-details-header">
          <div>
            <button
              className="user-details-back"
              onClick={() => navigate("/admin/users")}
            >
              <ArrowLeft size={17} />
              Back to Users
            </button>

            <h1>Customer Details</h1>
            <p>View customer information and their order history.</p>
          </div>

          <button
            className="user-details-refresh"
            onClick={() => window.location.reload()}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="customer-profile-card">
          <div className="customer-profile-top">
            <div className="customer-profile-info">
              <div className="customer-profile-name">
                <h2>{user.name || "Unnamed Customer"}</h2>
                <span>Customer ID: #{user._id}</span>
              </div>
            </div>

            <span
              className={`customer-account-status ${
                user.isBlocked ? "blocked" : "active"
              }`}
            >
              <span className="status-dot"></span>
              {user.isBlocked ? "Blocked" : "Active"}
            </span>
          </div>

          <div className="customer-information-grid">
            <div className="customer-information-item">
              <div className="customer-information-icon">
                <UserRound size={18} />
              </div>
              <div>
                <span>Customer Name</span>
                <strong>{user.name || "—"}</strong>
              </div>
            </div>

            <div className="customer-information-item">
              <div className="customer-information-icon">
                <Mail size={18} />
              </div>
              <div>
                <span>Email Address</span>
                <strong>{user.email || "—"}</strong>
              </div>
            </div>

            <div className="customer-information-item">
              <div className="customer-information-icon">
                <Phone size={18} />
              </div>
              <div>
                <span>Phone Number</span>
                <strong>{user.contact || "Not provided"}</strong>
              </div>
            </div>

            <div className="customer-information-item">
              <div className="customer-information-icon">
                <CalendarDays size={18} />
              </div>
              <div>
                <span>Registered Date</span>
                <strong>{formatDate(user.createdAt)}</strong>
              </div>
            </div>

            <div className="customer-information-item">
              <div className="customer-information-icon">
                <RefreshCw size={18} />
              </div>
              <div>
                <span>Last Login</span>
                <strong>{formatDateTime(user.lastLogin)}</strong>
              </div>
            </div>

            <div className="customer-information-item">
              <div className="customer-information-icon">
                <MapPin size={18} />
              </div>
              <div>
                <span>Address</span>
                <strong>
                  {[user.address, user.city, user.state, user.zip, user.country]
                    .filter(Boolean)
                    .join(", ") || "Not provided"}
                </strong>
              </div>
            </div>
          </div>
        </div>

        <div className="customer-order-summary">
          <div className="customer-summary-card">
            <div className="customer-summary-icon">
              <ShoppingBag size={20} />
            </div>
            <div>
              <span>Total Orders</span>
              <strong>{orders.length}</strong>
            </div>
          </div>

          <div className="customer-summary-card">
            <div className="customer-summary-icon">
              <Package size={20} />
            </div>
            <div>
              <span>Books Ordered</span>
              <strong>{totalBooks}</strong>
            </div>
          </div>

          <div className="customer-summary-card">
            <div className="customer-summary-icon">
              <ShoppingBag size={20} />
            </div>
            <div>
              <span>Total Order Value</span>
              <strong>{formatCurrency(totalSpent)}</strong>
            </div>
          </div>
        </div>

        <section className="customer-orders-section">
          <div className="customer-orders-header">
            <div>
              <h2>Customer Order History</h2>
              <p>All orders placed by this customer.</p>
            </div>

            <span className="customer-order-count">
              {orders.length} {orders.length === 1 ? "Order" : "Orders"}
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="customer-no-orders">
              <div className="customer-no-orders-icon">
                <ShoppingBag size={28} />
              </div>
              <h3>No Orders Yet</h3>
              <p>This customer has not placed any orders.</p>
            </div>
          ) : (
            <>
              <div className="customer-orders-table-wrapper">
                <table className="customer-orders-table">
                  <thead>
                    <tr>
                      <th>ORDER ID</th>
                      <th>ORDER DATE</th>
                      <th>BOOKS</th>
                      <th>TOTAL AMOUNT</th>
                      <th>PAYMENT</th>
                      <th>ORDER STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {currentOrders.map((order) => (
                      <tr key={order._id}>
                        <td>
                          <strong className="customer-order-id">
                            #{order.orderId}
                          </strong>
                        </td>

                        <td>{formatDate(order.createdAt)}</td>

                        <td>
                          <span className="customer-order-items">
                            {(order.items || []).reduce(
                              (total, item) => total + (item.quantity || 0),
                              0,
                            )}{" "}
                            Books
                          </span>
                        </td>

                        <td>
                          <strong className="customer-order-amount">
                            {formatCurrency(order.total)}
                          </strong>
                        </td>

                        <td>
                          <span
                            className={`customer-order-status payment-${getStatusClass(
                              order.paymentStatus,
                            )}`}
                          >
                            {order.paymentStatus || "Pending"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`customer-order-status order-${getStatusClass(
                              order.status,
                            )}`}
                          >
                            {order.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="customer-orders-pagination">
                  <span className="customer-pagination-info">
                    Showing {startIndex + 1}–
                    {Math.min(startIndex + ORDERS_PER_PAGE, orders.length)} of{" "}
                    {orders.length} orders
                  </span>

                  <div className="customer-pagination-controls">
                    <button
                      className="customer-pagination-arrow"
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={17} />
                    </button>

                    {Array.from({ length: totalPages }, (_, index) => (
                      <button
                        key={index + 1}
                        className={`customer-pagination-number ${
                          currentPage === index + 1 ? "active" : ""
                        }`}
                        onClick={() => goToPage(index + 1)}
                      >
                        {index + 1}
                      </button>
                    ))}

                    <button
                      className="customer-pagination-arrow"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      aria-label="Next page"
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
};

export default UserDetails;
