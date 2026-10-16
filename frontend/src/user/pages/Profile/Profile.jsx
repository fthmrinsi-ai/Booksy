import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  BookOpen,
  Bell,
  Pencil,
  ArrowRight,
  Copy,
  Gift,
  ShoppingBag,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";

import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import ProfileSidebar from "../../components/Sidebar/Sidebar";
import { getProfile } from "../../services/profileService";
import { logoutUser } from "../../services/authService";

import "./profile.css";

const Profile = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Load the logged-in user's actual profile.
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

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login", { replace: true });
    }
  };

  const handleCopyReferral = async () => {
    const referralCode = user?.referralId;

    if (!referralCode) return;

    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Unable to copy the referral code.");
    }
  };

  const fullName = user?.name || "Reader";
  const initials = fullName
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const referralCode = user?.referralId || "";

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

              {/* Connect your orders API here to show real order rows. */}
              <div className="profile-orders-empty">
                <span className="profile-empty-icon">
                  <ShoppingBag size={24} />
                </span>
                <h3>Your reading journey starts here</h3>
                <p>Your recent orders and delivery updates will appear here.</p>
                <button
                  type="button"
                  onClick={() => navigate("/books")}
                  className="profile-secondary-button"
                >
                  Explore Books <ArrowRight size={15} />
                </button>
              </div>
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
                  <Bell size={30} />
                </span>
                <h3>Notifications</h3>
                <p>Stay updated on orders and offers.</p>
                <button
                  type="button"
                  onClick={() => navigate("/profile/notifications")}
                >
                  View Notifications <ArrowRight size={15} />
                </button>
              </article>
            </section>

            {/* REFERRAL BANNER */}
            <section className="profile-referral">
              <div className="profile-referral-image" />

              <div className="profile-referral-content">
                <span className="profile-eyebrow">REFER &amp; EARN</span>
                <h2>Share the Love for Books</h2>
                <p>
                  Invite your friends to Booksy and share your love for reading.
                </p>
              </div>

              <div className="profile-referral-actions">
                <div className="profile-referral-code">
                  <span>{referralCode || "No referral code available"}</span>
                  {referralCode && (
                    <button
                      type="button"
                      onClick={handleCopyReferral}
                      aria-label="Copy referral code"
                      title="Copy referral code"
                    >
                      {copied ? <CheckCircle2 size={19} /> : <Copy size={19} />}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  className="profile-share-button"
                  onClick={handleCopyReferral}
                  disabled={!referralCode}
                >
                  <Gift size={17} />
                  {copied ? "Copied!" : "Copy Code"}
                </button>
              </div>
            </section>

            <div className="profile-logout-row">
              <span>Enjoying your Booksy reading space?</span>
              <button type="button" onClick={handleLogout}>
                <UserRound size={15} />
                Log Out
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
