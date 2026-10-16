import { Link, useLocation, useNavigate } from "react-router-dom";
import "./OrderSuccess.css";
import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
const formatPrice = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();

  let savedOrder = null;

  try {
    savedOrder = JSON.parse(localStorage.getItem("lastOrder") || "null");
  } catch {
    savedOrder = null;
  }

  const order = location.state?.order || savedOrder;

  if (!order) {
    return (
      <div className="os-page">
        <header className="os-navbar">
          <Link to="/home" className="os-logo">
            <span className="os-logo-icon">▤</span> Booksy
          </Link>
          <nav>
            <Link to="/home">Home</Link>
            <Link to="/books">Books</Link>
            <Link to="/books">Offers</Link>
          </nav>
        </header>

        <main className="os-empty">
          <div className="os-empty-icon">!</div>
          <h1>Order details not found</h1>
          <p>Please visit your orders page to view your purchases.</p>
          <button onClick={() => navigate("/home")}>Continue Shopping</button>
        </main>
      </div>
    );
  }

  const items = order.items || [];

  const subtotal = Number(order.subtotal || 0);
  const discount = Number(order.discount || 0);
  const tax = Number(order.tax || 0);
  const shipping = Number(order.shippingCharge || 0);
  const total = Number(order.total || 0);

  const address = order.shippingAddress || {};

  const orderDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Just now";

  const status = order.status || "Pending";

  return (
    <div className="os-page">
      <HomeNavbar />

      <main className="os-container">
        {/* Success message */}
        <section className="os-hero">
          <div className="os-success-check">✓</div>
          <p className="os-eyebrow">THANK YOU FOR YOUR ORDER</p>
          <h1>Order Successful!</h1>
          <h2>Thank you for shopping with Booksy.</h2>
          <p className="os-hero-description">
            Your order has been placed successfully. We’ll keep you updated as
            it progresses.
          </p>
          <div className="os-confirmation-tag">
            <span>✓</span> Order confirmation complete
          </div>
        </section>

        {/* Main order information */}
        <section className="os-info-strip">
          <div className="os-info-item">
            <span className="os-info-icon">▤</span>
            <div>
              <p>Order Number</p>
              <strong>{order.orderId || order._id || "N/A"}</strong>
            </div>
          </div>

          <div className="os-info-item">
            <span className="os-info-icon">▦</span>
            <div>
              <p>Order Date</p>
              <strong>{orderDate}</strong>
            </div>
          </div>

          <div className="os-info-item">
            <span className="os-info-icon">▱</span>
            <div>
              <p>Payment Method</p>
              <strong>
                {order.paymentMethod === "COD"
                  ? "Cash on Delivery"
                  : order.paymentMethod || "N/A"}
              </strong>
            </div>
          </div>
        </section>

        <div className="os-content-grid">
          {/* Ordered books */}
          <section className="os-card os-items-card">
            <div className="os-card-heading">
              <div>
                <p className="os-section-label">YOUR PURCHASE</p>
                <h2>Order Items</h2>
              </div>
              <span className="os-item-count">
                {items.length} {items.length === 1 ? "book" : "books"}
              </span>
            </div>

            {items.length > 0 ? (
              <div className="os-items-list">
                {items.map((item, index) => {
                  const quantity = Number(item.quantity || 1);
                  const price = Number(item.price || 0);
                  const discountPercent = Number(item.discount || 0);
                  const itemTotal = Number(
                    item.itemTotal ??
                      Math.round(
                        price * (1 - discountPercent / 100) * quantity * 100,
                      ) / 100,
                  );

                  return (
                    <article
                      className="os-product"
                      key={item.product || item._id || index}
                    >
                      <div className="os-product-image">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title || "Book cover"}
                          />
                        ) : (
                          <div className="os-no-image">Booksy</div>
                        )}
                      </div>

                      <div className="os-product-details">
                        <h3>{item.title || "Book"}</h3>
                        <p className="os-product-author">
                          {item.author || "Booksy collection"}
                        </p>

                        <div className="os-product-prices">
                          <strong>{formatPrice(itemTotal)}</strong>
                          {discountPercent > 0 && (
                            <span className="os-discount-badge">
                              {discountPercent}% OFF
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="os-product-quantity">
                        <span>Qty</span>
                        <strong>{quantity}</strong>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="os-muted">No item details are available.</p>
            )}
          </section>

          {/* Price summary */}
          <section className="os-card os-summary-card">
            <p className="os-section-label">PAYMENT BREAKDOWN</p>
            <h2>Order Summary</h2>

            <div className="os-summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <div className="os-summary-row os-savings">
              <span>Discount</span>
              <span>− {formatPrice(discount)}</span>
            </div>

            <div className="os-summary-row">
              <span>Tax (5%)</span>
              <span>{formatPrice(tax)}</span>
            </div>

            <div className="os-summary-row">
              <span>Shipping Charge</span>
              <span>{shipping === 0 ? "FREE" : formatPrice(shipping)}</span>
            </div>

            <div className="os-summary-total">
              <span>Order Total</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <p className="os-payment-note">
              {order.paymentMethod === "COD"
                ? "Pay when your order is delivered."
                : `Payment status: ${order.paymentStatus || "Pending"}`}
            </p>
          </section>

          {/* Shipping address */}
          <section className="os-card os-address-card">
            <div className="os-card-heading">
              <div>
                <p className="os-section-label">DELIVERY DETAILS</p>
                <h2>Shipping Address</h2>
              </div>
              <span className="os-address-icon">⌖</span>
            </div>

            {address.name ? (
              <div className="os-address">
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
              <p className="os-muted">Shipping address is not available.</p>
            )}
          </section>

          {/* Order status */}
          <section className="os-card os-status-card">
            <p className="os-section-label">WHAT HAPPENS NEXT?</p>
            <h2>Order Status</h2>

            <div className="os-status-banner">
              <span className="os-status-dot">✓</span>
              <div>
                <strong>{status}</strong>
                <p>
                  {status.toLowerCase() === "delivered"
                    ? "Your order has been delivered."
                    : status.toLowerCase() === "shipped"
                      ? "Your order is on its way."
                      : status.toLowerCase() === "processing"
                        ? "Your order is being prepared."
                        : "Your order has been received."}
                </p>
              </div>
            </div>

            <div className="os-status-steps">
              <div className="os-step os-step-active">
                <span>✓</span>
                <p>Order Placed</p>
              </div>
              <div className="os-step">
                <span>2</span>
                <p>Processing</p>
              </div>
              <div className="os-step">
                <span>3</span>
                <p>Shipped</p>
              </div>
              <div className="os-step">
                <span>4</span>
                <p>Delivered</p>
              </div>
            </div>
            <p className="os-status-footnote">
              The steps will progress as your order status is updated.
            </p>
          </section>
        </div>

        {/* Email notification */}
        <section className="os-email-notice">
          <span className="os-email-icon">✉</span>
          <div>
            <strong>Stay updated on your order</strong>
            <p>
              Visit My Orders anytime to check your order status and details.
            </p>
          </div>
        </section>

        {/* Actions */}
        <div className="os-actions">
          <button
            className="os-primary-button"
            onClick={() => navigate("/books")}
          >
            Continue Shopping <span>→</span>
          </button>

          <button
            className="os-secondary-button"
            onClick={() => navigate("/orders")}
          >
            View My Orders
          </button>
        </div>
      </main>
    </div>
  );
};

export default OrderSuccess;
