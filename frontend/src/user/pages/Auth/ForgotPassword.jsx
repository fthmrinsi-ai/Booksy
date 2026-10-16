import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { forgotPassword } from "../../services/authService";
import "./auth.css";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await forgotPassword(email);

      if (response.success) {
        navigate(
          "/verify-otp",
          { replace: true },
          {
            state: {
              email,
              fromForgotPassword: true,
            },
          },
        );
      }
    } catch (error) {
      console.log("Forgot password error:", error.response?.data);
      setError(
        error.response?.data?.message || "Unable to process password reset",
      );
    }
  };

  return (
    <AuthLayout
      imageLabel="BOOKSY ATELIER"
      imageTitle="Find your way back."
      quote="Books are a uniquely portable magic."
      author="STEPHEN KING"
    >
      {error && <div className="auth-error">{error}</div>}

      <div className="auth-heading forgot-heading">
        <h2>Forgot password?</h2>

        <p>
          Enter your registered email address and we'll send you a recovery code
          to reset your password.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>EMAIL ADDRESS</label>

          <div className="input-wrapper">
            <span className="input-icon">✉</span>

            <input
              type="email"
              placeholder="jane.doe@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <button className="auth-submit" type="submit">
          Send Recovery Code
          <span>→</span>
        </button>
      </form>

      <div className="forgot-divider"></div>

      <p className="remember-password">
        Remember password? <Link to="/login">Log in</Link>
      </p>

      <div className="security-note">
        <span>♧</span>
        Secured with Ex Libris End-to-End Patron Encryption
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
