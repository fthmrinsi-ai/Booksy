import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { resetPassword } from "../../services/authService";
import "./auth.css";

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;
  const otp = location.state?.otp;

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    // Strong password validation
    const strongPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!strongPassword.test(password)) {
      setError(
        "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special symbol.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!email || !otp) {
      setError("Invalid password reset session. Please try again.");
      return;
    }

    try {
      const response = await resetPassword(email, otp, password);

      if (response.success) {
        navigate("/login", { replace: true });
      }
    } catch (error) {
      console.error("Reset password error:", error);

      setError(
        error.response?.data?.message ||
          "Password reset failed. Please try again.",
      );
    }
  };

  return (
    <AuthLayout
      imageTitle="A fresh chapter."
      quote="It is never too late to be what you might have been."
      author="GEORGE ELIOT"
    >
      {/* ERROR */}
      {error && <div className="auth-error">{error}</div>}

      <div className="auth-heading reset-heading">
        <h2>Set new password</h2>

        <p>Your new password must be different from previous passwords.</p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* NEW PASSWORD */}
        <div className="form-group">
          <label>NEW PASSWORD</label>

          <div className="input-wrapper">
            <span className="input-icon">♙</span>

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter new password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              required
            />

            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "◉" : "◌"}
            </button>
          </div>
        </div>

        {/* SECURITY CRITERIA */}
        <div className="security-box">
          <strong>SECURITY CRITERIA</strong>

          <div className="criteria-grid">
            <span>
              <b>✓</b>
              At least 8 characters
            </span>

            <span>
              <b>✓</b>
              One uppercase letter
            </span>

            <span>
              <b>✓</b>
              One lowercase letter
            </span>

            <span>
              <b>✓</b>
              One number
            </span>

            <span>
              <b>✓</b>
              One special character
            </span>
          </div>
        </div>

        {/* CONFIRM PASSWORD */}
        <div className="form-group">
          <label>CONFIRM NEW PASSWORD</label>

          <div className="input-wrapper">
            <span className="input-icon">♧</span>

            <input
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setError("");
              }}
              required
            />

            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowConfirm(!showConfirm)}
            >
              {showConfirm ? "◉" : "◌"}
            </button>
          </div>
        </div>

        <button className="auth-submit" type="submit">
          Reset Password & Log In
          <span>→</span>
        </button>
      </form>

      <Link to="/login" className="reset-back">
        ← Back to Log in
      </Link>
    </AuthLayout>
  );
};

export default ResetPassword;
