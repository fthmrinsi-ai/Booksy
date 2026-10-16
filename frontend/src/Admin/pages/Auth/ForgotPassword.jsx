import { useState } from "react";
import { useNavigate } from "react-router-dom";

import AdminAuthLayout from "../../components/AuthLayout/AdminAuthLayout";
import { forgotAdminPassword } from "../../services/adminAuthService";

import "./AdminAuth.css";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    try {
      setLoading(true);

      const response = await forgotAdminPassword(email);

      if (response.success) {
        navigate("/admin/verify-otp", {
          state: {
            email,
          },
        });
      }
    } catch (error) {
      console.error(
        "Admin forgot password error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Unable to send verification code. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminAuthLayout
      title="Forgot password?"
      description="Enter your credentials to recover your account access."
      leftTitle={
        <>
          Reset your admin
          <br />
          password.
        </>
      }
      leftDescription="Enter your registered admin email address to receive a secure 6-digit verification code."
    >
      <form
        className="admin-form"
        onSubmit={handleSubmit}
      >
        <div className="admin-form-group">
          <label htmlFor="email">
            EMAIL ADDRESS
          </label>

          <input
            id="email"
            type="email"
            className="admin-input"
            placeholder="admin@booksy.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            required
          />
        </div>

        {error && (
          <div className="admin-auth-error">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="admin-submit-button"
          disabled={loading}
        >
          {loading
            ? "Sending..."
            : "Send Verification Code →"}
        </button>

        <div className="admin-bottom-text">
          Remember your password?{" "}

          <button
            type="button"
            className="admin-bottom-link"
            onClick={() =>
              navigate("/admin/login")
            }
          >
            Return to Log in
          </button>
        </div>
      </form>
    </AdminAuthLayout>
  );
};

export default ForgotPassword;