import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  BookOpen,
  Pencil,
  LockKeyhole,
  ArrowRight,
  ShoppingBag,
  CalendarDays,
} from "lucide-react";

import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import ProfileSidebar from "../../components/Sidebar/Sidebar";
import { getProfile } from "../../services/profileService";
import { getMyOrders } from "../../services/orderService";
import "./profile.css";

const Profile = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recentOrders, setRecentOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await getProfile();

        if (response.success) {
          setUser(response.user);
        } else {
          setError(response.message || "Unable to load profile.");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  useEffect(() => {
    const loadRecentOrders = async () => {
      try {
        setOrdersLoading(true);
        setOrdersError("");

        const response = await getMyOrders();

        if (response.success) {
          const orders = response.orders || [];

          const recentBooks = orders
            .flatMap((order) =>
              (order.items || []).map((item, index) => ({
                ...item,
                orderDate: order.createdAt,
                orderStatus: order.status,
                orderId: order.orderId || order._id,
                uniqueKey: `${order._id}-${item.product || index}`,
              })),
            )
            .slice(0, 5);

          setRecentOrders(recentBooks);
        } else {
          setOrdersError(response.message || "Unable to load recent orders.");
        }
      } catch (err) {
        console.error("Load recent orders error:", err);
        setOrdersError(
          err.response?.data?.message || "Unable to load recent orders.",
        );
      } finally {
        setOrdersLoading(false);
      }
    };

    loadRecentOrders();
  }, []);

  const fullName = user?.name || "Reader";
  const initials = fullName
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const displayValue = (value) =>
    value && String(value).trim() ? value : "Not added yet";

  if (loading) {
    return (
      <div className="profile-page">
        <HomeNavbar />
        <div className="profile-message">Opening your reading space...</div>
        <Footer />
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="profile-page">
        <HomeNavbar />
        <div className="profile-message profile-message-error">
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Try again</button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="profile-page">
      <HomeNavbar />

      {/* HERO BANNER */}
      <section className="profile-hero">
        <div className="profile-hero-image" />
        <div className="profile-hero-content">
          <span className="profile-eyebrow">MY ACCOUNT</span>
          <h1>
            Welcome Back,
            <br />
            Reader
          </h1>

          <div className="profile-ornament" aria-hidden="true">
            <span />
            <span className="profile-ornament-symbol">❧</span>
            <span />
          </div>
          <p>
            Your personal reading space.
            <br />
            Explore, manage, and continue your journey
            <br className="profile-desktop-break" /> with Booksy.
          </p>
        </div>
      </section>

      <main className="profile-container">
        <div className="profile-layout">
          {/* SIDEBAR */}
          <ProfileSidebar />
          {/* MAIN CONTENT */}
          <div className="profile-content">
            {/* PERSONAL DETAILS */}
            <section className="profile-card personal-details-card">
              <div className="profile-card-heading">
                <div>
                  <h2>Personal Details</h2>
                  <p className="profile-card-subtitle">
                    Your details, all in one place.
                  </p>
                </div>

                <button
                  className="profile-edit-button"
                  onClick={() => navigate("/edit-profile")}
                  type="button"
                >
                  <Pencil size={16} />
                  Edit Profile
                </button>
              </div>

              {error && (
                <p className="profile-inline-error" role="alert">
                  {error}
                </p>
              )}

              <div className="profile-details-grid">
                <div className="profile-detail">
                  <label>Full Name</label>
                  <div className="profile-detail-value">
                    <span className="profile-detail-icon">
                      <UserRound size={19} />
                    </span>
                    <span>{displayValue(user?.name)}</span>
                  </div>
                </div>

                <div className="profile-detail">
                  <label>Email Address</label>
                  <div className="profile-detail-value">
                    <span className="profile-detail-icon">
                      <Mail size={19} />
                    </span>
                    <span className="profile-value-text">
                      {displayValue(user?.email)}
                    </span>
                  </div>
                </div>

                <div className="profile-detail">
                  <label>Phone Number</label>
                  <div className="profile-detail-value">
                    <span className="profile-detail-icon">
                      <Phone size={19} />
                    </span>
                    <span>{displayValue(user?.contact)}</span>
                  </div>
                </div>

                <div className="profile-detail">
                  <label>Delivery Address</label>
                  <div className="profile-detail-value">
                    <span className="profile-detail-icon">
                      <MapPin size={19} />
                    </span>
                    <span className="profile-value-text">
                      {displayValue(
                        [user?.address, user?.city, user?.state]
                          .filter(Boolean)
                          .join(", "),
                      )}
                    </span>
                  </div>
                </div>

                <div className="profile-detail">
                  <label>Country</label>
                  <div className="profile-detail-value">
                    <span className="profile-detail-icon">
                      <MapPin size={19} />
                    </span>
                    <span>{displayValue(user?.country)}</span>
                  </div>
                </div>

                <div className="profile-detail">
                  <label>Postal Code</label>
                  <div className="profile-detail-value">
                    <span className="profile-detail-icon">
                      <CalendarDays size={19} />
                    </span>
                    <span>{displayValue(user?.zip)}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* RECENT ORDERS */}
            <section className="profile-card profile-orders-card">
              <div className="profile-card-heading">
                <div>
                  <h2>Recent Orders</h2>
                  <p className="profile-card-subtitle">
                    Keep track of your latest book purchases.
                  </p>
                </div>

                <button
                  className="profile-text-link"
                  type="button"
                  onClick={() => navigate("/orders")}
                >
                  View All Orders <ArrowRight size={16} />
                </button>
              </div>
              {ordersLoading ? (
                <div className="profile-orders-message">
                  Loading your recent orders...
                </div>
              ) : ordersError ? (
                <div className="profile-orders-message profile-orders-error">
                  {ordersError}
                </div>
              ) : recentOrders.length === 0 ? (
                <div className="profile-orders-empty">
                  <span className="profile-empty-icon">
                    <ShoppingBag size={24} />
                  </span>

                  <h3>Your reading journey starts here</h3>
                  <p>
                    Your recent orders and delivery updates will appear here.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/books")}
                    className="profile-secondary-button"
                  >
                    Explore Books <ArrowRight size={15} />
                  </button>
                </div>
              ) : (
                <div className="profile-recent-books">
                  {recentOrders.map((item) => (
                    <div className="profile-recent-book" key={item.uniqueKey}>
                      <div className="profile-recent-book-image">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title || "Book cover"}
                          />
                        ) : (
                          <BookOpen size={28} />
                        )}
                      </div>

                      <div className="profile-recent-book-info">
                        <h3>{item.title || "Untitled Book"}</h3>

                        <p>Quantity: {item.quantity}</p>

                        <p>
                          Ordered on:{" "}
                          {item.orderDate
                            ? new Date(item.orderDate).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )
                            : "Date unavailable"}
                        </p>
                      </div>

                      <div className="profile-recent-book-right">
                        <strong>
                          ₹{Number(item.itemTotal || 0).toLocaleString("en-IN")}
                        </strong>

                        <span className="profile-order-status">
                          {item.orderStatus || "Pending"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* SHORTCUT CARDS */}
            <section className="profile-shortcuts">
              <article className="profile-shortcut-card">
                <span className="profile-shortcut-icon">
                  <BookOpen size={30} />
                </span>
                <h3>My Wishlist</h3>
                <p>Books you love, saved for later.</p>
                <button type="button" onClick={() => navigate("/wishlist")}>
                  View Wishlist <ArrowRight size={15} />
                </button>
              </article>
              <article className="profile-shortcut-card">
                <span className="profile-shortcut-icon">
                  <MapPin size={30} />
                </span>
                <h3>Saved Addresses</h3>
                <p>Manage your delivery addresses.</p>
                <button
                  type="button"
                  onClick={() => navigate("/profile/addresses")}
                >
                  Manage Addresses <ArrowRight size={15} />
                </button>
              </article>
              <article className="profile-shortcut-card">
                <span className="profile-shortcut-icon">
                  <LockKeyhole size={30} />
                </span>

                <h3>Security & Password</h3>
                <p>Manage your password and keep your account secure.</p>

                <button
                  type="button"
                  onClick={() => navigate("/profile/security")}
                >
                  Manage Security <ArrowRight size={15} />
                </button>
              </article>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
