import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { signupUser, googleLoginUser } from "../../services/authService";
import { GoogleLogin } from "@react-oauth/google";

import "./auth.css";

const Signup = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const referralIdFromURL = searchParams.get("referralId") || "";
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    referralId: referralIdFromURL.toUpperCase(),
  });
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setPasswordError("");

    const strongPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!strongPassword.test(formData.password)) {
      setPasswordError(
        "Password must contain at least 8 characters, uppercase, lowercase, number and special symbol.",
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    try {
      const response = await signupUser({
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        referralId: formData.referralId,
      });

      if (response.success) {
        navigate("/verify-Email", {
          replace: true,
          state: {
            email: formData.email,
          },
        });
      }
    } catch (error) {
      console.error("Signup error:", error);

      setPasswordError(
        error.response?.data?.message || "Signup failed. Please try again.",
      );
    }
  };
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setPasswordError("");

      const response = await googleLoginUser(credentialResponse.credential);

      if (response.success) {
        localStorage.setItem("token", response.token);
        localStorage.setItem("user", JSON.stringify(response.user));

        window.dispatchEvent(new Event("authChange"));

        navigate("/home", { replace: true });
      }
    } catch (error) {
      console.error("Google signup error:", error);

      setPasswordError(
        error.response?.data?.message ||
          "Google signup failed. Please try again.",
      );
    }
  };
  return (
    <AuthLayout
      imageLabel=""
      imageTitle="Begin your"
      imageItalic="reading journey."
      quote="There is no friend as loyal as a book."
      author="ERNEST HEMINGWAY"
    >
      <div className="auth-heading">
        <h2>Create an account</h2>
        <p>Begin your curated literary journey today.</p>
      </div>
      <div className="google-login-wrapper">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => {
            setPasswordError(
              "Google signup was unsuccessful. Please try again.",
            );
          }}
          theme="outline"
          size="large"
          text="continue_with"
          shape="rectangular"
          width="100%"
        />
      </div>
      <div className="or-divider">
        <span>OR REGISTER WITH EMAIL</span>
      </div>

      <form onSubmit={handleSubmit}>
        {/* FULL NAME */}
        <div className="form-group">
          <label>FULL NAME</label>

          <div className="input-wrapper">
            <input
              type="text"
              name="fullName"
              placeholder="janecrist"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {/* EMAIL */}
        <div className="form-group">
          <label>EMAIL ADDRESS</label>

          <div className="input-wrapper">
            <input
              type="email"
              name="email"
              placeholder="jane@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>
            REFERRAL ID <span className="optional">(OPTIONAL)</span>
          </label>

          <div className="input-wrapper">
            <input
              type="text"
              name="referralId"
              placeholder="Enter referral ID"
              value={formData.referralId}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* PASSWORD ROW */}

        {passwordError && <div className="auth-error">{passwordError}</div>}

        <div className="password-row">
          {/* PASSWORD */}
          <div className="form-group">
            <label>PASSWORD</label>

            <div className="input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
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

          {/* CONFIRM PASSWORD */}
          <div className="form-group">
            <label>CONFIRM PASSWORD</label>

            <div className="input-wrapper">
              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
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
        </div>

        {/* TERMS */}
        <label className="terms">
          <input type="checkbox" required />

          <span>
            I agree to the <a href="#">Terms of Service</a> and{" "}
            <a href="#">Privacy Policy</a>.
          </span>
        </label>

        {/* BUTTON */}
        <button className="auth-submit" type="submit">
          Create Account
        </button>
      </form>

      <p className="bottom-auth-text">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
};

export default Signup;
