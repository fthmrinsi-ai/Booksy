import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Hash,
  ShoppingBag,
  CreditCard,
  Package,
  IndianRupee,
  Mail,
  Phone,
  UserRound,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Ban,
} from "lucide-react";

import Sidebar from "../../components/Sidebar/Sidebar";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import { getOrderById, updateReturnStatus } from "../../services/orderService";

import "./OrderDetails.css";

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const loadOrder = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOrderById(id);

      if (response.success) {
        setOrder(response.order);
      } else {
        setError(response.message || "Unable to load order details.");
      }
    } catch (error) {
      console.error("Get order details error:", error);
      setError(
        error.response?.data?.message || "Unable to load order details.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const formatDateTime = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Pending":
        return "order-details-status pending";
      case "Confirmed":
        return "order-details-status confirmed";
      case "Processing":
        return "order-details-status processing";
      case "Packed":
        return "order-details-status packed";
      case "Shipped":
        return "order-details-status shipped";
      case "Out for Delivery":
        return "order-details-status out-delivery";
      case "Delivered":
        return "order-details-status delivered";
      case "Cancelled":
        return "order-details-status cancelled";
      default:
        return "order-details-status";
    }
  };

  const getReturnClass = (status) => {
    switch (status) {
      case "Requested":
        return "order-return-badge requested";
      case "Approved":
        return "order-return-badge approved";
      case "Rejected":
        return "order-return-badge rejected";
      case "Completed":
        return "order-return-badge completed";
      default:
        return "order-return-badge not-requested";
    }
  };

  const handleReturnAction = async (newStatus) => {
    if (!order || actionLoading) return;

    const actionText =
      newStatus === "Approved"
        ? "approve this return request"
        : newStatus === "Rejected"
          ? "reject this return request"
          : "mark this return as completed";

    if (!window.confirm(`Are you sure you want to ${actionText}?`)) {
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccessMessage("");

      const response = await updateReturnStatus(order._id, newStatus);

      if (!response.success) {
        setError(response.message || "Unable to update return status.");
        return;
      }

      setSuccessMessage(
        response.message || `Return status updated to ${newStatus}.`,
      );

      await loadOrder();
    } catch (error) {
      console.error("Update return status error:", error);
      setError(
        error.response?.data?.message || "Unable to update return status.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const returnStatus = order?.returnStatus || "Not Requested";

  return (
    <div className="admin-order-details-page">
      <Sidebar />
      <AdminNavbar />

      <main className="admin-order-details-main">
        <div className="order-details-header">
          <div>
            <button
              type="button"
              className="order-details-back-btn"
              onClick={() => navigate("/admin/orders")}
            >
              <ArrowLeft size={17} />
              Back to Orders
            </button>

            <h1>Order Details</h1>
            <p>View complete information about this customer order.</p>
          </div>
        </div>

        {loading ? (
          <div className="order-details-message">Loading order details...</div>
        ) : error && !order ? (
          <div className="order-details-message error">{error}</div>
        ) : order ? (
          <>
            {error && <div className="order-details-action-error">{error}</div>}

            {successMessage && (
              <div className="order-details-action-success">
                {successMessage}
              </div>
            )}

            <section className="order-information-card">
              <div className="order-information-heading">
                <div>
                  <h2>Order Information</h2>
                  <p>Basic details about this order.</p>
                </div>

                <span className={getStatusClass(order.status)}>
                  {order.status}
                </span>
              </div>

              <div className="order-information-grid">
                <div className="order-information-item">
                  <div className="order-information-icon">
                    <Hash size={19} />
                  </div>
                  <div>
                    <span>Order ID</span>
                    <strong>#{order.orderId}</strong>
                  </div>
                </div>

                <div className="order-information-item">
                  <div className="order-information-icon">
                    <CalendarDays size={19} />
                  </div>
                  <div>
                    <span>Order Date & Time</span>
                    <strong>{formatDateTime(order.createdAt)}</strong>
                  </div>
                </div>

                <div className="order-information-item">
                  <div className="order-information-icon">
                    <Package size={19} />
                  </div>
                  <div>
                    <span>Order Status</span>
                    <strong>{order.status || "Not available"}</strong>
                  </div>
                </div>

                <div className="order-information-item">
                  <div className="order-information-icon">
                    <ShoppingBag size={19} />
                  </div>
                  <div>
                    <span>Order Type</span>
                    <strong>{order.orderType || "Online Order"}</strong>
                  </div>
                </div>

                <div className="order-information-item">
                  <div className="order-information-icon">
                    <CreditCard size={19} />
                  </div>
                  <div>
                    <span>Payment Status</span>
                    <strong
                      className={
                        order.paymentStatus === "Paid"
                          ? "order-payment-paid"
                          : "order-payment-pending"
                      }
                    >
                      {order.paymentStatus || "Not available"}
                    </strong>
                  </div>
                </div>

                <div className="order-information-item total-amount-item">
                  <div className="order-information-icon">
                    <IndianRupee size={19} />
                  </div>
                  <div>
                    <span>Order Total Amount</span>
                    <strong className="order-total-amount">
                      ₹{Number(order.total || 0).toFixed(2)}
                    </strong>
                  </div>
                </div>
              </div>
            </section>

            {order.status === "Cancelled" && (
              <section className="order-extra-information-card">
                <div className="order-extra-heading">
                  <Ban size={20} />
                  <div>
                    <h2>Cancellation Information</h2>
                    <p>This order has been cancelled.</p>
                  </div>
                </div>

                <div className="order-extra-grid">
                  <div className="order-extra-item">
                    <span>Cancellation Reason</span>
                    <strong>
                      {order.cancelReason || "No reason provided"}
                    </strong>
                  </div>

                  <div className="order-extra-item">
                    <span>Cancelled Date</span>
                    <strong>{formatDateTime(order.cancelledAt)}</strong>
                  </div>
                </div>
              </section>
            )}

            <section className="order-extra-information-card">
              <div className="order-extra-heading">
                <RotateCcw size={20} />
                <div>
                  <h2>Return Information</h2>
                  <p>Manage the customer's return request.</p>
                </div>
                <span className={getReturnClass(returnStatus)}>
                  {returnStatus}
                </span>
              </div>

              {returnStatus === "Not Requested" ? (
                <div className="order-return-empty">
                  <Clock size={19} />
                  <span>
                    No return request has been submitted for this order.
                  </span>
                </div>
              ) : (
                <>
                  <div className="order-extra-grid">
                    <div className="order-extra-item">
                      <span>Return Reason</span>
                      <strong>
                        {order.returnReason || "No reason provided"}
                      </strong>
                    </div>

                    <div className="order-extra-item">
                      <span>Return Requested Date</span>
                      <strong>{formatDateTime(order.returnRequestedAt)}</strong>
                    </div>

                    <div className="order-extra-item">
                      <span>Return Processed Date</span>
                      <strong>{formatDateTime(order.returnProcessedAt)}</strong>
                    </div>
                  </div>

                  {returnStatus === "Requested" && (
                    <div className="order-return-actions">
                      <button
                        type="button"
                        className="order-return-action approve"
                        disabled={actionLoading}
                        onClick={() => handleReturnAction("Approved")}
                      >
                        <CheckCircle2 size={16} />
                        {actionLoading ? "Updating..." : "Approve Return"}
                      </button>

                      <button
                        type="button"
                        className="order-return-action reject"
                        disabled={actionLoading}
                        onClick={() => handleReturnAction("Rejected")}
                      >
                        <XCircle size={16} />
                        Reject Return
                      </button>
                    </div>
                  )}

                  {returnStatus === "Approved" && (
                    <div className="order-return-actions">
                      <button
                        type="button"
                        className="order-return-action complete"
                        disabled={actionLoading}
                        onClick={() => handleReturnAction("Completed")}
                      >
                        <CheckCircle2 size={16} />
                        {actionLoading ? "Updating..." : "Complete Return"}
                      </button>
                    </div>
                  )}

                  {returnStatus === "Rejected" && (
                    <p className="order-return-note">
                      This return request has been rejected.
                    </p>
                  )}

                  {returnStatus === "Completed" && (
                    <p className="order-return-note completed">
                      This return has been marked as completed.
                    </p>
                  )}
                </>
              )}
            </section>

            <section className="customer-information-card">
              <div className="customer-information-heading">
                <div>
                  <h2>Customer Information</h2>
                  <p>Details of the customer who placed this order.</p>
                </div>
              </div>

              <div className="customer-profile">
                <div className="customer-profile-avatar">
                  {order.user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div className="customer-profile-info">
                  <h3>{order.user?.name || "Unknown Customer"}</h3>
                  <span>Customer</span>
                </div>
              </div>

              <div className="customer-information-grid">
                <div className="customer-information-item">
                  <div className="customer-information-icon">
                    <Mail size={19} />
                  </div>
                  <div>
                    <span>Email Address</span>
                    <strong>{order.user?.email || "Not available"}</strong>
                  </div>
                </div>

                <div className="customer-information-item">
                  <div className="customer-information-icon">
                    <Phone size={19} />
                  </div>
                  <div>
                    <span>Contact Number</span>
                    <strong>{order.user?.contact || "Not available"}</strong>
                  </div>
                </div>

                <div className="customer-information-item">
                  <div className="customer-information-icon">
                    <UserRound size={19} />
                  </div>
                  <div>
                    <span>Customer ID</span>
                    <strong>{order.user?._id || "Not available"}</strong>
                  </div>
                </div>

                <div className="customer-information-item">
                  <div className="customer-information-icon">
                    <CalendarDays size={19} />
                  </div>
                  <div>
                    <span>Customer Since</span>
                    <strong>
                      {order.user?.createdAt
                        ? new Date(order.user.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )
                        : "Not available"}
                    </strong>
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
};

export default OrderDetails;
