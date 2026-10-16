import {
  LayoutDashboard,
  Package,
  Shapes,
  Warehouse,
  ShoppingCart,
  Users,
  Wallet,
  BarChart3,
  Settings,
  CreditCard,
  Info,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { adminLogout } from "../../services/adminAuthService";
import "./Sidebar.css";

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await adminLogout();
    } catch (error) {
      console.error("Admin logout error:", error);
    } finally {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("admin");

      navigate("/admin/login", {
        replace: true,
      });
    }
  };

  return (
    <aside className="admin-sidebar">
      {/* LOGO */}
      <div className="sidebar-logo">
        <span className="logo-icon">▰</span>
        <span>Booksy</span>
      </div>

      {/* MAIN MENU */}
      <nav className="sidebar-menu">
        <Link to="/admin/dashboard" className="sidebar-item">
          <LayoutDashboard size={15} />
          <span>Dashboard</span>
        </Link>

        <Link to="/admin/products" className="sidebar-item">
          <Package size={15} />
          <span>Products</span>
        </Link>

        <Link to="/admin/categories" className="sidebar-item">
          <Shapes size={15} />
          <span>Category</span>
        </Link>

        <Link to="/admin/inventory" className="sidebar-item">
          <Warehouse size={15} />
          <span>Inventory</span>
        </Link>

        <Link to="/admin/orders" className="sidebar-item">
          <ShoppingCart size={15} />
          <span>Orders</span>
        </Link>

        <Link to="/admin/users" className="sidebar-item">
          <Users size={15} />
          <span>Users</span>
        </Link>

        <a className="sidebar-item">
          <Wallet size={15} />
          <span>Wallet</span>
        </a>

        <a className="sidebar-item">
          <BarChart3 size={15} />
          <span>Analytics</span>
        </a>

        <a className="sidebar-item">
          <Settings size={15} />
          <span>Settings</span>
        </a>

        {/* SETTINGS SUBMENU */}
        <div className="sidebar-submenu">
          <a>
            <CreditCard size={11} />
            <span>Payment</span>
          </a>

          <a>
            <Info size={11} />
            <span>About</span>
          </a>
        </div>

        <button type="button" onClick={handleLogout}>
          Logout
        </button>
      </nav>
    </aside>
  );
};

export default Sidebar;
