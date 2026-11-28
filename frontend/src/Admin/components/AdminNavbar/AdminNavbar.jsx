import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  ChevronDown,
  Settings,
  LogOut,
  Plus,
  Menu,
} from "lucide-react";

import { adminLogout } from "../../services/adminAuthService";
import "./AdminNavbar.css";

const AdminNavbar = () => {
  const navigate = useNavigate();
  const profileRef = useRef(null);

  const [profileOpen, setProfileOpen] = useState(false);

  const [admin] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("admin") || "{}");
    } catch {
      return {};
    }
  });

  const adminName = admin?.name || "Admin User";
  const adminEmail = admin?.email || "Administrator";
  const adminInitial = adminName.charAt(0).toUpperCase();

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await adminLogout();
    } catch (error) {
      console.error("Admin logout error:", error);
    } finally {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("admin");
      navigate("/admin/login", { replace: true });
    }
  };

  const openSidebar = () => {
    window.dispatchEvent(new Event("admin-sidebar-toggle"));
  };

  return (
    <header className="admin-navbar">
      <div className="admin-navbar-left">
        <button
          type="button"
          className="admin-mobile-menu-button"
          onClick={openSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={23} />
        </button>
      </div>

      <div className="admin-navbar-right">
        <button
          className="add-product-button"
          onClick={() => navigate("/admin/products/add")}
        >
          <Plus size={17} />
          <span>Add Product</span>
        </button>

        <div className="admin-navbar-divider"></div>

        <div className="admin-profile-wrapper" ref={profileRef}>
          <button
            type="button"
            className={`admin-profile-trigger ${
              profileOpen ? "profile-active" : ""
            }`}
            onClick={() => setProfileOpen((previous) => !previous)}
            aria-expanded={profileOpen}
            aria-label="Open admin profile menu"
          >
            <div className="admin-profile-avatar">
              {adminInitial || <UserRound size={18} />}
            </div>

            <div className="admin-profile-info">
              <strong>{adminName}</strong>
              <small>Superadmin</small>
            </div>

            <ChevronDown
              size={17}
              className={`profile-chevron ${profileOpen ? "chevron-open" : ""}`}
            />
          </button>

          {profileOpen && (
            <div className="admin-profile-dropdown">
              <div className="dropdown-profile-info">
                <div className="dropdown-avatar">
                  {adminInitial || <UserRound size={18} />}
                </div>

                <div>
                  <strong>{adminName}</strong>
                  <span>{adminEmail}</span>
                </div>
              </div>

              <div className="dropdown-divider"></div>

              <button
                type="button"
                className="dropdown-menu-item"
                onClick={() => {
                  setProfileOpen(false);
                  navigate("/admin/details");
                }}
              >
                <Settings size={17} />
                <span>Admin Details</span>
              </button>

              <button
                type="button"
                className="dropdown-menu-item logout-menu-item"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
