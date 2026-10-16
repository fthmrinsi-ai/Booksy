import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminLogin } from "../../services/adminAuthService";
import AdminAuthLayout from "../../components/AuthLayout/AdminAuthLayout";

import "./AdminAuth.css";

const AdminLogin = () => {

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });


  const handleChange = (e) => {

    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };


  const handleSubmit = async (e) => {
  e.preventDefault();

  setError("");

  try {
    setLoading(true);

    const response = await adminLogin({
      email: formData.email,
      password: formData.password,
    });

    if (response.success) {
      localStorage.setItem("adminToken", response.token);
      localStorage.setItem(
        "admin",
        JSON.stringify(response.admin)
      );

      navigate("/admin/dashboard", { replace: true });
    }
  } catch (error) {
    console.error("Admin login error:", error);

    setError(
      error.response?.data?.message ||
        "Admin login failed. Please try again."
    );
  } finally {
    setLoading(false);
  }
};

  return (

    <AdminAuthLayout

      title="Log in"

      description="Enter your credentials to access the admin console."

      leftTitle={
        <>
          Welcome back to
          <br />
          your admin portal.
        </>
      }

      leftDescription="Take control of every chapter with complete oversight of the catalog, community, and curated orders."
    >

      <form
        className="admin-form"
        onSubmit={handleSubmit}
      >

        {/* EMAIL */}

        <div className="admin-form-group">

          <label htmlFor="email">
            EMAIL ADDRESS
          </label>

          <input
            id="email"
            type="email"
            name="email"
            className="admin-input"
            placeholder="admin@booksy.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

        </div>


        {/* PASSWORD */}

        <div className="admin-form-group">

          <div className="admin-password-row">

            <label htmlFor="password">
              PASSWORD
            </label>

            <button
              type="button"
              className="admin-forgot-link"
              onClick={() => navigate("/admin/forgot-password")}
            >
              Forgot password?
            </button>

          </div>


          <div className="admin-input-wrapper">

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              className="admin-input admin-password-input"
              placeholder="••••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <button
              type="button"
              className="admin-eye-button"
              onClick={() =>
                setShowPassword(!showPassword)
              }
            >
              {showPassword ? "◉" : "◌"}
            </button>

          </div>

        </div>


        {/* REMEMBER */}

        <label className="admin-remember">

          <input
            type="checkbox"
            name="remember"
            checked={formData.remember}
            onChange={handleChange}
          />

          Remember me for 30 days

        </label>

         {error && (
         <div className="admin-auth-error">
          {error}
          </div>
           )}  



        {/* LOGIN BUTTON */}

        <button
          type="submit"
          className="admin-submit-button"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login to Dashboard →"}
        </button>


        

      </form>

    </AdminAuthLayout>
  );
};

export default AdminLogin;