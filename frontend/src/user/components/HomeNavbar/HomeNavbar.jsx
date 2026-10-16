import { Link, useNavigate, NavLink } from "react-router-dom";
import { FiHeart, FiShoppingBag, FiUser, FiMenu } from "react-icons/fi";
import { useEffect, useState } from "react";
import logo from "../../../assets/logo/booksy-logo.png";
import { logoutUser } from "../../services/authService";
import "./HomeNavbar.css";

function HomeNavbar() {
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("token")),
  );
  const [cartCount, setCartCount] = useState(0);
  useEffect(() => {
    const checkLoginStatus = () => {
      setIsLoggedIn(Boolean(localStorage.getItem("token")));
    };

    window.addEventListener("storage", checkLoginStatus);
    window.addEventListener("focus", checkLoginStatus);
    window.addEventListener("authChange", checkLoginStatus);

    return () => {
      window.removeEventListener("storage", checkLoginStatus);
      window.removeEventListener("focus", checkLoginStatus);
      window.removeEventListener("authChange", checkLoginStatus);
    };
  }, []);
  // Logout
  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      setIsLoggedIn(false);
      navigate("/login", { replace: true });
    }
  };

  // Cart count
  useEffect(() => {
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem("cart")) || [];

      const count = cart.reduce(
        (total, item) => total + (Number(item.quantity) || 1),
        0,
      );

      setCartCount(count);
    };

    updateCartCount();

    window.addEventListener("storage", updateCartCount);

    return () => {
      window.removeEventListener("storage", updateCartCount);
    };
  }, []);

  return (
    <nav className="home-navbar">
      <div className="home-navbar-container">
        {/* LOGO */}
        <Link to="/home" className="home-brand">
          <img src={logo} alt="Booksy" />
        </Link>

        {/* CENTER NAVIGATION */}
        <div className="home-nav-links">
          <NavLink
            to="/home"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Home
          </NavLink>

          <NavLink
            to="/books"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Books
          </NavLink>

          <NavLink
            to="/about"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            About Us
          </NavLink>

          <NavLink
            to="/offers"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Offers
          </NavLink>

          <NavLink
            to="/bestsellers"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Bestsellers
          </NavLink>
        </div>

        {/* RIGHT SIDE */}
        <div className="home-nav-actions">
          {/* WISHLIST */}
          <button
            type="button"
            className="home-nav-icon"
            onClick={() => navigate("/wishlist")}
            aria-label="Wishlist"
          >
            <FiHeart />
          </button>

          {/* CART */}
          <button
            type="button"
            className="home-nav-icon navbar-cart"
            onClick={() => navigate("/cart")}
            aria-label="Cart"
          >
            <FiShoppingBag />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>

          {/* PROFILE */}
          <button
            type="button"
            className="home-nav-icon"
            onClick={() => navigate("/profile")}
            aria-label="Profile"
          >
            <FiUser />
          </button>

          {/* LOGIN / LOGOUT */}
          {isLoggedIn ? (
            <button
              type="button"
              className="home-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          ) : (
            <button
              type="button"
              className="home-logout"
              onClick={() => navigate("/login")}
            >
              Login
            </button>
          )}
        </div>

        {/* MOBILE MENU */}
        <button type="button" className="home-mobile-menu" aria-label="Menu">
          <FiMenu />
        </button>
      </div>
    </nav>
  );
}

export default HomeNavbar;
