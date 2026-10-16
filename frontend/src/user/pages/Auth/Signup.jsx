import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { signupUser } from "../../services/authService";
import "./auth.css";

const Signup = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    referralId: "",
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

      {/* GOOGLE */}
      <button className="google-btn" type="button">
        <span className="google-icon">G</span>
        Continue with Google
      </button>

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
