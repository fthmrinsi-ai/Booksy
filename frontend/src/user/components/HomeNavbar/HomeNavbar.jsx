import { Link, useNavigate, NavLink } from "react-router-dom";
import {
  FiHeart,
  FiShoppingBag,
  FiUser,
  FiMenu,
  FiX,
  FiLogOut,
} from "react-icons/fi";
import { useEffect, useRef, useState } from "react";
import logo from "../../../assets/logo/booksy-logo.png";
import { logoutUser } from "../../services/authService";
import "./HomeNavbar.css";

function HomeNavbar() {
  const navigate = useNavigate();
  const profileDropdownRef = useRef(null);
  const mobileMenuRef = useRef(null);

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("token")),
  );
  const [cartCount, setCartCount] = useState(0);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const closeMenus = () => {
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
  };

  // Login status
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

  // Close dropdowns when clicking outside, pressing Escape, or resizing to desktop
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target)
      ) {
        setIsProfileOpen(false);
      }

      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        setIsMobileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 750) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Logout
  const handleLogout = async () => {
    closeMenus();

    try {
      await logoutUser();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      setIsLoggedIn(false);
      window.dispatchEvent(new Event("authChange"));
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

  const navLinkClass = ({ isActive }) => (isActive ? "active" : "");

  return (
    <nav className="home-navbar" ref={mobileMenuRef}>
      <div className="home-navbar-container">
        {/* LOGO */}
        <Link to="/home" className="home-brand" onClick={closeMenus}>
          <img src={logo} alt="Booksy" />
        </Link>

        {/* CENTER / MOBILE NAVIGATION */}
        <div
          className={`home-nav-links ${isMobileMenuOpen ? "mobile-open" : ""}`}
        >
          <NavLink to="/home" className={navLinkClass} onClick={closeMenus}>
            Home
          </NavLink>

          <NavLink to="/books" className={navLinkClass} onClick={closeMenus}>
            Books
          </NavLink>

          <NavLink to="/about" className={navLinkClass} onClick={closeMenus}>
            About Us
          </NavLink>

          <NavLink to="/offers" className={navLinkClass} onClick={closeMenus}>
            Offers
          </NavLink>

          <NavLink
            to="/bestsellers"
            className={navLinkClass}
            onClick={closeMenus}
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
            onClick={() => {
              closeMenus();
              navigate("/wishlist");
            }}
            aria-label="Wishlist"
          >
            <FiHeart />
          </button>

          {/* CART */}
          <button
            type="button"
            className="home-nav-icon navbar-cart"
            onClick={() => {
              closeMenus();
              navigate("/cart");
            }}
            aria-label="Cart"
          >
            <FiShoppingBag />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>

          {/* PROFILE ICON AND DROPDOWN */}
          <div className="profile-dropdown-wrapper" ref={profileDropdownRef}>
            <button
              type="button"
              className="home-nav-icon"
              onClick={() => {
                setIsMobileMenuOpen(false);
                if (!isLoggedIn) {
                  navigate("/login");
                  return;
                }

                setIsProfileOpen((prev) => !prev);
              }}
              aria-label="Profile menu"
              aria-expanded={isProfileOpen}
            >
              <FiUser />
            </button>

            {isLoggedIn && isProfileOpen && (
              <div className="profile-dropdown-menu">
                <button
                  type="button"
                  className="profile-dropdown-item"
                  onClick={() => {
                    closeMenus();
                    navigate("/profile");
                  }}
                >
                  <FiUser />
                  <span>My Profile</span>
                </button>

                <div className="profile-dropdown-divider"></div>

                <button
                  type="button"
                  className="profile-dropdown-item logout-dropdown-item"
                  onClick={handleLogout}
                >
                  <FiLogOut />
                  <span>Log out</span>
                </button>
              </div>
            )}
          </div>

          {/* LOGIN BUTTON FOR LOGGED-OUT USERS */}
          {!isLoggedIn && (
            <button
              type="button"
              className="home-logout"
              onClick={() => {
                closeMenus();
                navigate("/login");
              }}
            >
              Login
            </button>
          )}
        </div>

        {/* MOBILE MENU */}
        <button
          type="button"
          className="home-mobile-menu"
          aria-label="Toggle menu"
          aria-expanded={isMobileMenuOpen}
          onClick={() => {
            setIsProfileOpen(false);
            setIsMobileMenuOpen((prev) => !prev);
          }}
        >
          {isMobileMenuOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>
    </nav>
  );
}

export default HomeNavbar;
