import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Truck,
  Eye,
  Search,
  CalendarDays,
  ChevronRight,
  ChevronLeft,
  BookOpen,
} from "lucide-react";

import ProfileSidebar from "../../components/Sidebar/Sidebar";
import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import { getMyOrders } from "../../services/orderService";

import "./Orders.css";

const Orders = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("All");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 8;

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyOrders();

        if (response.success) {
          setOrders(response.orders || []);
        } else {
          setError(response.message || "Unable to load orders.");
        }
      } catch (err) {
        console.error("Get orders error:", err);
        setError(err.response?.data?.message || "Unable to load your orders.");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const tabs = [
    { label: "All", short: "All" },
    { label: "Pending", short: "Pending" },
    { label: "Shipped", short: "Shipped" },
    { label: "Out for Delivery", short: "Out for Delivery" },
    { label: "Delivered", short: "Delivered" },
    { label: "Cancelled", short: "Cancelled" },
  ];

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "order-status delivered";
      case "pending":
        return "order-status processing";
      case "shipped":
        return "order-status shipped";
      case "out for delivery":
        return "order-status out-for-delivery";
      case "cancelled":
        return "order-status cancelled";
      default:
        return "order-status";
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getOrderNumber = (order) =>
    order.orderId || order._id?.slice(-6)?.toUpperCase() || "—";

  const getFirstItem = (order) => order.items?.[0];

  const getBookTitle = (order) =>
    getFirstItem(order)?.title || getFirstItem(order)?.name || "Book";

  const getItemQuantity = (order) =>
    (order.items || []).reduce(
      (total, item) => total + Number(item.quantity || 1),
      0,
    );

  const getTotal = (order) => Number(order.total || 0);

  const filteredOrders = useMemo(() => {
    const now = new Date();

    return orders
      .filter((order) => {
        const statusMatches =
          activeTab === "All" ||
          order.status?.toLowerCase() === activeTab.toLowerCase();

        const searchableText = [
          getOrderNumber(order),
          getBookTitle(order),
          ...(order.items || []).map((item) => item.title || item.name || ""),
        ]
          .join(" ")
          .toLowerCase();

        const searchMatches = searchableText.includes(
          searchTerm.trim().toLowerCase(),
        );

        const orderDate = new Date(order.createdAt);
        let dateMatches = true;

        if (!Number.isNaN(orderDate.getTime())) {
          if (dateRange === "30") {
            const cutoff = new Date();
            cutoff.setDate(now.getDate() - 30);
            dateMatches = orderDate >= cutoff;
          } else if (dateRange === "90") {
            const cutoff = new Date();
            cutoff.setDate(now.getDate() - 90);
            dateMatches = orderDate >= cutoff;
          } else if (dateRange === "365") {
            const cutoff = new Date();
            cutoff.setDate(now.getDate() - 365);
            dateMatches = orderDate >= cutoff;
          }
        }

        return statusMatches && searchMatches && dateMatches;
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [orders, activeTab, searchTerm, dateRange]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / itemsPerPage),
  );

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm, dateRange]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const totalSpent = filteredOrders
    .filter((order) => order.status?.toLowerCase() !== "cancelled")
    .reduce((sum, order) => sum + getTotal(order), 0);

  const statusCounts = (status) =>
    status === "All"
      ? orders.length
      : orders.filter(
          (order) => order.status?.toLowerCase() === status.toLowerCase(),
        ).length;

  const pageStart =
    filteredOrders.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;

  const pageEnd = Math.min(currentPage * itemsPerPage, filteredOrders.length);

  return (
    <div className="orders-page">
      <HomeNavbar />

      {/* BREADCRUMB */}
      <nav className="orders-breadcrumb" aria-label="Breadcrumb">
        <button type="button" onClick={() => navigate("/home")}>
          Home
        </button>
        <ChevronRight size={13} />
        <button type="button" onClick={() => navigate("/profile")}>
          My Account
        </button>
        <ChevronRight size={13} />
        <span>My Orders</span>
      </nav>

      {/* LIBRARY HERO */}
      <section className="orders-hero">
        <div className="orders-hero-image" />
        <div className="orders-hero-content">
          <span className="orders-hero-eyebrow">MY ACCOUNT</span>
          <h1>
            Welcome Back,
            <br />
            Reader
          </h1>

          <div className="orders-hero-ornament" aria-hidden="true">
            <span />
            <b>❧</b>
            <span />
          </div>

          <p>
            Your personal reading space.
            <br />
            Explore, manage, and continue your journey
            <br className="orders-desktop-break" /> with Booksy.
          </p>
        </div>
      </section>

      {/* PAGE CONTENT */}
      <main className="orders-container">
        <div className="orders-layout">
          <ProfileSidebar activeItem="orders" />

          <section className="orders-content">
            <div className="orders-card">
              <div className="orders-heading">
                <div>
                  <span className="orders-section-eyebrow">
                    YOUR READING JOURNEY
                  </span>
                  <h2>All Orders</h2>
                  <p>Every book you have ordered, all in one place.</p>
                </div>
              </div>

              {/* FILTERS */}
              <div className="orders-toolbar">
                <div
                  className="orders-tabs"
                  role="group"
                  aria-label="Filter orders"
                >
                  {tabs.map((tab) => (
                    <button
                      key={tab.label}
                      type="button"
                      className={
                        activeTab === tab.label
                          ? "order-tab active"
                          : "order-tab"
                      }
                      onClick={() => setActiveTab(tab.label)}
                    >
                      <span className="order-tab-dot" />
                      <span className="order-tab-label">{tab.short}</span>
                      <span className="order-tab-count">
                        {statusCounts(tab.label)}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="orders-tools">
                  <label className="orders-search">
                    <Search size={16} />
                    <input
                      type="search"
                      placeholder="Search books or order number..."
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      aria-label="Search orders"
                    />
                  </label>

                  <label className="orders-date-filter">
                    <CalendarDays size={15} />
                    <select
                      value={dateRange}
                      onChange={(event) => setDateRange(event.target.value)}
                      aria-label="Filter by date"
                    >
                      <option value="all">All dates</option>
                      <option value="30">Last 30 days</option>
                      <option value="90">Last 3 months</option>
                      <option value="365">Last year</option>
                    </select>
                  </label>
                </div>
              </div>

              {/* ORDER TABLE */}
              {loading ? (
                <div className="orders-message">
                  <ShoppingBag size={34} />
                  <p>Opening your order history...</p>
                </div>
              ) : error ? (
                <div className="orders-message orders-error">
                  <ShoppingBag size={34} />
                  <h3>Unable to load orders</h3>
                  <p>{error}</p>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                  >
                    Try Again
                  </button>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="orders-message">
                  <BookOpen size={38} />
                  <h3>No orders found</h3>
                  <p>
                    {orders.length === 0
                      ? "Your next favourite story is waiting to be discovered."
                      : "Try changing your search or order filters."}
                  </p>
                  {orders.length === 0 && (
                    <button type="button" onClick={() => navigate("/books")}>
                      Explore Books
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="orders-table-wrap">
                    <table className="orders-table">
                      <thead>
                        <tr>
                          <th>Order Details</th>
                          <th>Purchased</th>
                          <th>Order Total</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {paginatedOrders.map((order) => {
                          const firstItem = getFirstItem(order);

                          return (
                            <tr key={order._id}>
                              <td>
                                <div className="orders-book-cell">
                                  <div className="orders-book-image">
                                    {firstItem?.image ? (
                                      <img
                                        src={firstItem.image}
                                        alt={getBookTitle(order)}
                                      />
                                    ) : (
                                      <BookOpen size={23} />
                                    )}
                                  </div>

                                  <div className="orders-book-info">
                                    <h3>{getBookTitle(order)}</h3>
                                    <span>Order #{getOrderNumber(order)}</span>
                                    {order.items?.length > 1 && (
                                      <small>
                                        +{order.items.length - 1} more{" "}
                                        {order.items.length === 2
                                          ? "book"
                                          : "books"}
                                      </small>
                                    )}
                                  </div>
                                </div>
                              </td>

                              <td>
                                <span className="orders-cell-label">
                                  {formatDate(order.createdAt)}
                                </span>
                                <small className="orders-quantity">
                                  Qty: {getItemQuantity(order)}
                                </small>
                              </td>

                              <td>
                                <span className="orders-total">
                                  ₹{getTotal(order).toFixed(2)}
                                </span>
                              </td>

                              <td>
                                <span className={getStatusClass(order.status)}>
                                  <span className="status-indicator" />
                                  {order.status || "Processing"}
                                </span>
                              </td>

                              <td>
                                <div className="orders-row-actions">
                                  <button
                                    type="button"
                                    className="orders-action-button"
                                    onClick={() =>
                                      navigate(`/orders/${order._id}`)
                                    }
                                  >
                                    <Eye size={14} />
                                    <span>View Details</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="orders-table-footer">
                    <span className="orders-spending">
                      Total spending: <strong>₹{totalSpent.toFixed(2)}</strong>
                      <small> · Excludes cancelled orders</small>
                    </span>
                  </div>

                  {/* PAGINATION */}
                  <div className="orders-pagination">
                    <span className="orders-page-summary">
                      {pageStart}–{pageEnd} of {filteredOrders.length}
                    </span>

                    <div className="orders-page-controls">
                      <button
                        type="button"
                        aria-label="Previous page"
                        disabled={currentPage === 1}
                        onClick={() =>
                          setCurrentPage((page) => Math.max(1, page - 1))
                        }
                      >
                        <ChevronLeft size={16} />
                        <span>Prev</span>
                      </button>

                      {Array.from(
                        { length: totalPages },
                        (_, index) => index + 1,
                      )
                        .filter(
                          (page) =>
                            page === 1 ||
                            page === totalPages ||
                            Math.abs(page - currentPage) <= 1,
                        )
                        .reduce((result, page, index, pages) => {
                          if (index > 0 && page - pages[index - 1] > 1) {
                            result.push("ellipsis");
                          }
                          result.push(page);
                          return result;
                        }, [])
                        .map((page, index) =>
                          page === "ellipsis" ? (
                            <span key={`ellipsis-${index}`}>…</span>
                          ) : (
                            <button
                              type="button"
                              key={page}
                              className={currentPage === page ? "active" : ""}
                              onClick={() => setCurrentPage(page)}
                            >
                              {page}
                            </button>
                          ),
                        )}

                      <button
                        type="button"
                        aria-label="Next page"
                        disabled={currentPage === totalPages}
                        onClick={() =>
                          setCurrentPage((page) =>
                            Math.min(totalPages, page + 1),
                          )
                        }
                      >
                        <span>Next</span>
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Orders;
