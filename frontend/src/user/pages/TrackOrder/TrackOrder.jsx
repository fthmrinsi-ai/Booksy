import { useNavigate, useParams } from "react-router-dom";
import {
  Check,
  Package,
  Truck,
  MapPin,
  CreditCard,
  HelpCircle,
  RotateCcw,
  XCircle,
  FileText,
} from "lucide-react";

import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import ProfileSidebar from "../../components/Sidebar/Sidebar";
import Footer from "../../components/Footer/Footer";

import "./TrackOrder.css";

const TrackOrder = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  /*
   * Later you can replace this with your backend order API.
   */
  const order = {
    id: id || "BKS-7829-441",
    date: "Oct 24, 2023",
    status: "Shipped",

    items: [
      {
        title: "The Overstory",
        author: "Richard Powers",
        category: "Fiction",
        quantity: 1,
        price: 24.0,
        image: "",
      },
      {
        title: "Silent Spring",
        author: "Rachel Carson",
        category: "Non-Fiction",
        quantity: 1,
        price: 18.5,
        image: "",
      },
    ],

    subtotal: 42.5,
    shipping: 5.0,
    tax: 3.4,
    total: 50.9,

    shippingAddress: {
      name: "Rinsi Fathima",
      address: "123 Eco Valley Rd, Apt 4B",
      city: "Portland, OR 97204",
      country: "United States",
    },

    payment: {
      method: "Cash on Delivery",
    },
  };

  const steps = [
    {
      id: "ordered",
      label: "Ordered",
      icon: Package,
      completed: true,
    },
    {
      id: "processing",
      label: "Processing",
      icon: Package,
      completed: true,
    },
    {
      id: "shipped",
      label: "Shipped",
      icon: Truck,
      completed: true,
    },
    {
      id: "delivered",
      label: "Delivered",
      icon: Check,
      completed: false,
    },
  ];

  const handleCancelOrder = () => {
    // Connect this later to your cancel-order API
    console.log("Cancel order:", order.id);
  };

  const handleReturnOrder = () => {
    // Connect this later to your return-order API
    console.log("Return order:", order.id);
  };

  return (
    <div className="track-order-page">
      {/* NAVBAR */}
      <HomeNavbar />

      {/* MAIN */}
      <main className="track-order-container">
        {/* SIDEBAR */}
        <ProfileSidebar activeItem="orders" />

        {/* CONTENT */}
        <section className="track-order-content">
          {/* HEADER */}
          <div className="track-order-header">
            <div>
              <h1>Order #{order.id}</h1>

              <p>Placed on {order.date}</p>
            </div>
          </div>

          {/* ORDER PROGRESS */}
          <div className="order-progress-card">
            <div className="progress-line">
              <div className="progress-line-filled"></div>
            </div>

            <div className="progress-steps">
              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <div
                    className={
                      step.completed
                        ? "progress-step completed"
                        : "progress-step"
                    }
                    key={step.id}
                  >
                    <div className="progress-icon">
                      <Icon size={14} />
                    </div>

                    <span>{step.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TWO COLUMN CONTENT */}
          <div className="track-order-grid">
            {/* LEFT */}
            <div className="track-left-column">
              {/* ITEMS */}
              <section className="track-card items-card">
                <div className="track-card-heading">
                  <h2>Items</h2>
                </div>

                <div className="order-items-list">
                  {order.items.map((item, index) => (
                    <div className="track-order-item" key={index}>
                      {/* IMAGE */}
                      <div className="track-item-image">
                        {item.image ? (
                          <img src={item.image} alt={item.title} />
                        ) : (
                          <div className="track-item-placeholder">
                            <Package size={25} />
                          </div>
                        )}
                      </div>

                      {/* DETAILS */}
                      <div className="track-item-info">
                        <h3>{item.title}</h3>

                        <p>{item.author}</p>

                        <span>{item.category}</span>
                      </div>

                      {/* QUANTITY */}
                      <div className="track-item-quantity">
                        Qty: {item.quantity}
                      </div>

                      {/* PRICE */}
                      <div className="track-item-price">
                        ₹{Number(item.price).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* RIGHT */}
            <div className="track-right-column">
              {/* SUMMARY */}
              <section className="track-card summary-card">
                <div className="track-card-heading">
                  <h2>Summary</h2>
                </div>

                <div className="summary-row">
                  <span>Subtotal</span>
                  <strong>₹{order.subtotal.toFixed(2)}</strong>
                </div>

                <div className="summary-row">
                  <span>Shipping</span>
                  <strong>₹{order.shipping.toFixed(2)}</strong>
                </div>

                <div className="summary-row">
                  <span>Tax (8%)</span>
                  <strong>₹{order.tax.toFixed(2)}</strong>
                </div>

                <div className="summary-total">
                  <span>Total</span>
                  <strong>₹{order.total.toFixed(2)}</strong>
                </div>
              </section>

              {/* SHIPPING */}
              <section className="track-card shipping-card">
                <div className="track-card-heading icon-heading">
                  <MapPin size={16} />
                  <h2>Shipping</h2>
                </div>

                <div className="shipping-details">
                  <strong>{order.shippingAddress.name}</strong>

                  <p>{order.shippingAddress.address}</p>

                  <p>{order.shippingAddress.city}</p>

                  <p>{order.shippingAddress.country}</p>
                </div>
              </section>

              {/* PAYMENT */}
              <section className="track-card payment-card">
                <div className="track-card-heading icon-heading">
                  <CreditCard size={16} />
                  <h2>Payment</h2>
                </div>

                <div className="payment-details">
                  <div className="cod-icon">₹</div>

                  <span>{order.payment.method}</span>
                </div>
              </section>

              {/* ACTION BUTTONS */}
              <div className="order-management-buttons">
                <button type="button" className="support-order-btn">
                  <HelpCircle size={13} />
                  Need Support?
                </button>

                <button
                  type="button"
                  className="return-order-btn"
                  onClick={handleReturnOrder}
                >
                  <RotateCcw size={13} />
                  Return Order
                </button>

                <button
                  type="button"
                  className="cancel-order-btn"
                  onClick={handleCancelOrder}
                >
                  <XCircle size={13} />
                  Cancel Order
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <Footer />
    </div>
  );
};

export default TrackOrder;
