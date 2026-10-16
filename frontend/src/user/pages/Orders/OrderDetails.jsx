import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Package,
  Truck,
  CreditCard,
  ShoppingBag,
} from "lucide-react";

import ProfileSidebar from "../../components/Sidebar/Sidebar";
import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import { getMyOrders } from "../../services/orderService";
import "./OrderDetails.css";

const formatPrice = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date, includeTime = false) => {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Not available";
  }

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
};

const steps = [
  { label: "Order Placed", icon: ShoppingBag },
  { label: "Processing", icon: Package },
  { label: "Shipped", icon: Truck },
  { label: "Delivered", icon: CheckCircle2 },
];

const getProgress = (status) => {
  switch (status?.toLowerCase()) {
    case "pending":
      return 0;
    case "processing":
      return 1;
    case "shipped":
    case "out for delivery":
      return 2;
    case "delivered":
      return 3;
    default:
      return -1;
  }
};

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyOrders();

        if (!response.success) {
          throw new Error(response.message || "Unable to load your order.");
        }

        const foundOrder = (response.orders || []).find(
          (item) => item._id === id || String(item.orderId) === id,
        );

        if (!foundOrder) {
          throw new Error("We couldn't find this order in your order history.");
        }

        if (isMounted) {
          setOrder(foundOrder);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load order details.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadOrder();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const status = order?.status || "Pending";
  const progress = getProgress(status);
  const address = order?.shippingAddress || {};
  const items = order?.items || [];

  const subtotal = Number(
    order?.subtotal ??
      items.reduce(
        (sum, item) =>
          sum + Number(item.price || 0) * Number(item.quantity || 1),
        0,
      ),
  );

  const discount = Number(order?.discount || 0);
  const tax = Number(order?.tax || 0);
  const shipping = Number(order?.shippingCharge || 0);
  const total = Number(order?.total || 0);

  const isCancelled = status.toLowerCase() === "cancelled";

  if (loading) {
    return (
      <div className="order-details-page">
        <HomeNavbar />
        <main className="od-message">
          <ShoppingBag size={34} />
          <p>Opening your order details...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-details-page">
        <HomeNavbar />
        <main className="od-message">
          <Package size={38} />
          <h1>Order details unavailable</h1>
          <p>{error || "This order could not be found."}</p>

          <button
            type="button"
            className="od-primary-button"
            onClick={() => navigate("/orders")}
          >
            <ArrowLeft size={16} />
            Back to My Orders
          </button>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="order-details-page">
      <HomeNavbar />

      {/* BREADCRUMB */}
      <nav className="od-breadcrumb" aria-label="Breadcrumb">
        <button type="button" onClick={() => navigate("/home")}>
          Home
        </button>
        <span>/</span>

        <button type="button" onClick={() => navigate("/profile")}>
          My Account
        </button>
        <span>/</span>

        <button type="button" onClick={() => navigate("/orders")}>
          My Orders
        </button>
        <span>/</span>

        <span>Order Details</span>
      </nav>

      {/* HERO */}
      <section className="od-hero">
        <div className="od-hero-image" />

        <div className="od-hero-content">
          <span className="od-eyebrow">YOUR BOOKSY JOURNEY</span>

          <h1>
            Every order
            <br />
            tells a story.
          </h1>

          <div className="od-ornament" aria-hidden="true">
            <span />
            <b>❧</b>
            <span />
          </div>

          <p>A closer look at the books making their way to you.</p>
        </div>
      </section>

      {/* MAIN LAYOUT */}
      <main className="od-container">
        <div className="od-layout">
          {/* LEFT SIDEBAR */}
          <ProfileSidebar activeItem="orders" />

          {/* RIGHT CONTENT */}
          <div className="od-main-content">
            {/* ORDER INFORMATION */}
            <section className="od-top-card">
              <div className="od-top-copy">
                <span className="od-section-label">ORDER INFORMATION</span>

                <h2>Order Details</h2>

                <p className="od-order-number">
                  Order #{order.orderId || order._id}
                </p>

                <p className="od-date">
                  <CalendarDays size={15} />
                  Placed on {formatDate(order.createdAt, true)}
                </p>
              </div>

              <div className="od-top-status">
                <span
                  className={`od-status-pill ${
                    isCancelled
                      ? "cancelled"
                      : status.toLowerCase().replaceAll(" ", "-")
                  }`}
                >
                  <span />
                  {status}
                </span>

                <span className="od-payment-method">
                  <CreditCard size={15} />
                  {order.paymentMethod === "COD"
                    ? "Cash on Delivery"
                    : order.paymentMethod || "Payment method unavailable"}
                </span>
              </div>
            </section>

            {/* TRACKING */}
            <section className="od-card od-tracking-card">
              <div className="od-card-heading">
                <div>
                  <span className="od-section-label">DELIVERY JOURNEY</span>

                  <h2>Track Your Order</h2>

                  <p>Follow your books from our shelves to your doorstep.</p>
                </div>

                <Truck className="od-heading-icon" size={27} />
              </div>

              {isCancelled ? (
                <div className="od-cancelled-note">
                  <Package size={22} />

                  <div>
                    <strong>This order has been cancelled.</strong>
                    <p>The delivery tracking timeline is no longer active.</p>
                  </div>
                </div>
              ) : (
                <div className="od-timeline">
                  {steps.map((step, index) => {
                    const StepIcon = step.icon;
                    const complete = progress >= index;
                    const current = progress === index;

                    return (
                      <div
                        className={`od-timeline-step ${
                          complete ? "complete" : ""
                        } ${current ? "current" : ""}`}
                        key={step.label}
                      >
                        <div className="od-step-marker">
                          {complete ? (
                            <CheckCircle2 size={19} />
                          ) : (
                            <StepIcon size={18} />
                          )}
                        </div>

                        <strong>{step.label}</strong>

                        <span>
                          {complete
                            ? current
                              ? "Current status"
                              : "Completed"
                            : "Awaiting update"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <p className="od-tracking-note">
                Tracking reflects the latest order status available in Booksy.
              </p>
            </section>

            {/* TWO-COLUMN ORDER DETAILS */}
            <div className="od-content-grid">
              {/* LEFT COLUMN */}
              <div className="od-left-column">
                {/* ORDERED BOOKS */}
                <section className="od-card od-items-card">
                  <div className="od-card-heading">
                    <div>
                      <span className="od-section-label">YOUR PURCHASE</span>
                      <h2>Books in This Order</h2>
                    </div>

                    <span className="od-count">
                      {items.length} {items.length === 1 ? "book" : "books"}
                    </span>
                  </div>

                  {items.length ? (
                    <div className="od-items-list">
                      {items.map((item, index) => {
                        const quantity = Number(item.quantity || 1);

                        const price = Number(item.price || 0);
                        const discountPercent = Number(item.discount || 0);

                        const itemTotal = Number(
                          item.itemTotal ??
                            Math.round(
                              price *
                                (1 - discountPercent / 100) *
                                quantity *
                                100,
                            ) / 100,
                        );

                        return (
                          <article
                            className="od-product"
                            key={item.product || item._id || index}
                          >
                            <div className="od-product-image">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.title || "Book cover"}
                                />
                              ) : (
                                <BookOpen size={28} />
                              )}
                            </div>

                            <div className="od-product-info">
                              <h3>{item.title || item.name || "Book"}</h3>

                              <p>{item.author || "Booksy collection"}</p>

                              <span>Quantity: {quantity}</span>

                              <span>Unit price: {formatPrice(price)}</span>
                            </div>

                            <strong className="od-product-total">
                              {formatPrice(itemTotal)}
                            </strong>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="od-muted">No item details are available.</p>
                  )}
                </section>

                {/* SHIPPING ADDRESS */}
                <section className="od-card od-address-card">
                  <div className="od-card-heading">
                    <div>
                      <span className="od-section-label">DELIVERY DETAILS</span>
                      <h2>Shipping Address</h2>
                    </div>

                    <MapPin className="od-heading-icon" size={25} />
                  </div>

                  {address.name ? (
                    <div className="od-address">
                      <strong>{address.name}</strong>

                      {address.address && <p>{address.address}</p>}

                      <p>
                        {[address.city, address.state, address.zip]
                          .filter(Boolean)
                          .join(", ")}
                      </p>

                      {address.country && <p>{address.country}</p>}

                      {address.contact && <p>Contact: {address.contact}</p>}
                    </div>
                  ) : (
                    <p className="od-muted">
                      Shipping address is not available for this order.
                    </p>
                  )}
                </section>
              </div>

              {/* RIGHT COLUMN */}
              <div className="od-right-column">
                {/* ORDER SUMMARY */}
                <section className="od-card od-summary-card">
                  <span className="od-section-label">PAYMENT BREAKDOWN</span>

                  <h2>Order Summary</h2>

                  <div className="od-summary-row">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>

                  <div className="od-summary-row od-savings">
                    <span>Discount</span>
                    <span>− {formatPrice(discount)}</span>
                  </div>

                  <div className="od-summary-row">
                    <span>Tax</span>
                    <span>{formatPrice(tax)}</span>
                  </div>

                  <div className="od-summary-row">
                    <span>Shipping</span>
                    <span>
                      {shipping === 0 ? "FREE" : formatPrice(shipping)}
                    </span>
                  </div>

                  <div className="od-summary-total">
                    <span>Order Total</span>
                    <strong>{formatPrice(total)}</strong>
                  </div>

                  <div className="od-payment-note">
                    {order.paymentMethod === "COD"
                      ? "Payment is due when your order is delivered."
                      : `Payment status: ${
                          order.paymentStatus || "Not available"
                        }`}
                  </div>
                </section>

                {/* PAYMENT INFORMATION */}
                <section className="od-card od-payment-card">
                  <div className="od-card-heading">
                    <div>
                      <span className="od-section-label">PAYMENT DETAILS</span>
                      <h2>Payment Information</h2>
                    </div>

                    <CreditCard className="od-heading-icon" size={25} />
                  </div>

                  <div className="od-payment-detail">
                    <span>Method</span>
                    <strong>
                      {order.paymentMethod === "COD"
                        ? "Cash on Delivery"
                        : order.paymentMethod || "Not available"}
                    </strong>
                  </div>

                  <div className="od-payment-detail">
                    <span>Payment status</span>
                    <strong>{order.paymentStatus || "Not available"}</strong>
                  </div>

                  <div className="od-payment-detail">
                    <span>Order status</span>
                    <strong>{status}</strong>
                  </div>
                </section>
              </div>
            </div>

            {/* BOTTOM ACTIONS */}
            <section className="od-bottom-actions">
              <div>
                <h3>Need to check another order?</h3>
                <p>
                  Your full order history is always available in your account.
                </p>
              </div>

              <div className="od-action-buttons">
                {!isCancelled && (
                  <button
                    type="button"
                    className="od-primary-button"
                    onClick={() => navigate(`/orders/${order._id}/track`)}
                  >
                    <Truck size={16} />
                    Track Order
                  </button>
                )}

                <button
                  type="button"
                  className="od-secondary-button"
                  onClick={() => navigate("/orders")}
                >
                  <ArrowLeft size={16} />
                  Back to My Orders
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default OrderDetails;
