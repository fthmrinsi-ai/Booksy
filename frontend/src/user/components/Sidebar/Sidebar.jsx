import {
  User,
  Heart,
  ShoppingBag,
  MapPin,
  Bell,
  Gift,
  LockKeyhole,
  LogOut,
} from "lucide-react";

import { useNavigate, useLocation } from "react-router-dom";

import "./Sidebar.css";

const ProfileSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      id: "profile",
      label: "Personal Details",
      icon: User,
      path: "/profile",
    },
    {
      id: "wishlist",
      label: "Wishlist",
      icon: Heart,
      path: "/wishlist",
    },
    {
      id: "orders",
      label: "Order History & Tracking",
      icon: ShoppingBag,
      path: "/orders",
    },
    {
      id: "addresses",
      label: "Saved Addresses",
      icon: MapPin,
      path: "/profile/addresses",
    },
    {
      id: "refer",
      label: "Refer & Earn",
      icon: Gift,
      path: "/profile/refer",
    },

    {
      id: "security",
      label: "Security & Password",
      icon: LockKeyhole,
      path: "/profile/security",
    },
  ];

  const getActiveItem = () => {
    const currentPath = location.pathname;

    return menuItems.find((item) => item.path === currentPath)?.id || "profile";
  };

  const activeItem = getActiveItem();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  const getUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  };

  const user = getUser();
  const userName = user?.name || "My Account";
  const initial = userName.charAt(0).toUpperCase();

  return (
    <aside className="profile-sidebar">
      {/* USER */}

      <div className="profile-sidebar-user">
        <div className="profile-sidebar-avatar">{initial}</div>

        <h3>{userName}</h3>
      </div>

      {/* MENU */}

      <nav className="profile-sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              className={
                activeItem === item.id
                  ? "profile-sidebar-item active"
                  : "profile-sidebar-item"
              }
              onClick={() => navigate(item.path)}
            >
              <Icon size={15} />

              <span>{item.label}</span>
            </button>
          );
        })}

        {/* LOGOUT */}

        <button
          type="button"
          className="profile-sidebar-item logout-item"
          onClick={handleLogout}
        >
          <LogOut size={15} />
          <span>Logout</span>
        </button>
      </nav>

      {/* QUOTE */}

      <div className="profile-sidebar-quote">
        <p>
          The best lover between the world of words is a reader who finds life
          in the pages.
        </p>

        <span>— Eleanor Roosevelt</span>
      </div>
    </aside>
  );
};

export default ProfileSidebar;
