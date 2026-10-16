import "./AdminNavbar.css";
import { Navigate, useNavigate } from "react-router-dom";

const AdminNavbar = () => {
  const navigate = useNavigate();

  return (
    <header className="admin-navbar">
      {/* RIGHT SIDE */}
      <div className="admin-navbar-right">
        <button
          className="add-product-button"
          onClick={() => navigate("/admin/products/add")}
        >
          + Add Product
        </button>

        <div className="admin-profile">
          <div>
            <strong>Admin User</strong>
            <small>Superadmin</small>
          </div>

          <div className="profile-circle">B</div>
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
