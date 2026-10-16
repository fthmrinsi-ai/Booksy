import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import AdminAuthLayout from "../../components/AuthLayout/AdminAuthLayout";
import { resetAdminPassword } from "../../services/adminAuthService";

import "./AdminAuth.css";

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";
  const otp = location.state?.otp || "";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email || !otp) {
      setError("Invalid password reset session. Please try again.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const response = await resetAdminPassword(
        email,
        otp,
        formData.password
      );

      if (response.success) {
        navigate("/admin/login", {
          replace: true,
        });
      }
    } catch (error) {
      console.error("Admin password reset error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to reset password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminAuthLayout
      title="Reset Password"
      description="Create a new secure password for your administrator account."
      leftTitle={
        <>
          Set new
          <br />
          credentials.
        </>
      }
      leftDescription="Ensure your new admin password meets all organizational security guidelines."
    >
      <form
        className="admin-form"
        onSubmit={handleSubmit}
      >
        {/* NEW PASSWORD */}

        <div className="admin-form-group">
          <label htmlFor="password">
            NEW PASSWORD
          </label>

          <div className="admin-input-wrapper">
            <input
              id="password"
              type={
                showPassword ? "text" : "password"
              }
              name="password"
              className="admin-input admin-password-input"
              placeholder="••••••••••"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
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

          <div className="admin-password-hint">
            Password must be at least 8 characters
          </div>
        </div>

        {/* CONFIRM PASSWORD */}

        <div className="admin-form-group">
          <label htmlFor="confirmPassword">
            CONFIRM NEW PASSWORD
          </label>

          <div className="admin-input-wrapper">
            <input
              id="confirmPassword"
              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }
              name="confirmPassword"
              className="admin-input admin-password-input"
              placeholder="••••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              minLength={8}
              required
            />

            <button
              type="button"
              className="admin-eye-button"
              onClick={() =>
                setShowConfirmPassword(
                  !showConfirmPassword
                )
              }
            >
              {showConfirmPassword ? "◉" : "◌"}
            </button>
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="admin-auth-error">
            {error}
          </div>
        )}

        {/* UPDATE */}

        <button
          type="submit"
          className="admin-submit-button"
          disabled={loading}
        >
          {loading
            ? "Updating..."
            : "Update Password →"}
        </button>

        {/* BACK */}

        <button
          type="button"
          className="admin-back-link"
          onClick={() => navigate("/admin/login")}
        >
          ← Back to Log in
        </button>
      </form>
    </AdminAuthLayout>
  );
};

export default ResetPassword;