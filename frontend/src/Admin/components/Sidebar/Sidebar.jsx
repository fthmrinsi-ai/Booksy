import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  Shapes,
  Warehouse,
  ShoppingCart,
  Users,
  BarChart3,
  LogOut,
  X,
} from "lucide-react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { adminLogout } from "../../services/adminAuthService";
import "./Sidebar.css";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const openSidebar = () => setMobileOpen(true);

    window.addEventListener("admin-sidebar-toggle", openSidebar);

    return () => {
      window.removeEventListener("admin-sidebar-toggle", openSidebar);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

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

  const menuItems = [
    {
      title: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Products",
      path: "/admin/products",
      icon: Package,
    },
    {
      title: "Category",
      path: "/admin/categories",
      icon: Shapes,
    },
    {
      title: "Inventory",
      path: "/admin/inventory",
      icon: Warehouse,
    },
    {
      title: "Orders",
      path: "/admin/orders",
      icon: ShoppingCart,
    },
    {
      title: "Users",
      path: "/admin/users",
      icon: Users,
    },
    {
      title: "Analytics",
      path: "/admin/analytics",
      icon: BarChart3,
    },
  ];

  return (
    <>
      {mobileOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-top">
          <div className="sidebar-logo">
            <span className="logo-icon">▰</span>
            <span>Booksy</span>
          </div>

          <button
            className="sidebar-close-button"
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="sidebar-menu">
          <div className="sidebar-menu-items">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/admin/dashboard"}
                  className={({ isActive }) =>
                    `sidebar-item ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span>{item.title}</span>
                </NavLink>
              );
            })}
          </div>

          <button
            type="button"
            className="sidebar-item sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={19} strokeWidth={1.8} />
            <span>Logout</span>
          </button>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
