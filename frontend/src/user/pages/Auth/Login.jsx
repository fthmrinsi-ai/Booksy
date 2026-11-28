import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { loginUser, googleLoginUser } from "../../services/authService";
import "./auth.css";
import { GoogleLogin } from "@react-oauth/google";

const Login = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    try {
      const response = await loginUser({
        email: formData.email,
        password: formData.password,
      });
      if (response.success) {
        localStorage.setItem("token", response.token);
        localStorage.setItem("user", JSON.stringify(response.user));

        // Notify the navbar that login was successful
        window.dispatchEvent(new Event("authChange"));

        navigate("/home", { replace: true });
      }
    } catch (error) {
      console.error("Login error:", error);

      setError(error.response?.data?.message || "Invalid email or password");
    }
  };
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setError("");

      const response = await googleLoginUser(credentialResponse.credential);

      if (response.success) {
        localStorage.setItem("token", response.token);
        localStorage.setItem("user", JSON.stringify(response.user));

        window.dispatchEvent(new Event("authChange"));

        navigate("/home", { replace: true });
      }
    } catch (error) {
      console.error("Google login error:", error);

      setError(
        error.response?.data?.message ||
          "Google login failed. Please try again.",
      );
    }
  };
  return (
    <AuthLayout
      imageTitle="Welcome back to"
      imageItalic="your reading journey."
      quote="A reader lives a thousand lives before he dies."
      author="GEORGE R. R. MARTIN"
    >
      {error && <div className="auth-error">{error}</div>}

      <div className="auth-heading login-heading">
        <h2>Log in</h2>
        <p>Enter your details to access your personal library.</p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* EMAIL */}
        <div className="form-group">
          <div className="label-with-link">
            <label>EMAIL ADDRESS</label>
          </div>

          <div className="input-wrapper">
            <input
              type="text"
              name="email"
              placeholder="jane.doe@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {/* PASSWORD */}
        <div className="form-group">
          <div className="label-with-link">
            <label>PASSWORD</label>

            <Link to="/forgot-password">Forgot password?</Link>
          </div>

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

        {/* REMEMBER */}
        <label className="remember-me">
          <input type="checkbox" />
          <span>Remember me</span>
        </label>

        {/* LOGIN */}
        <button className="auth-submit" type="submit">
          Log In
          <span>→</span>
        </button>
      </form>

      {/* OR */}
      <div className="login-divider">
        <span>OR</span>
      </div>
      <div className="google-login-wrapper">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => {
            setError("Google login was unsuccessful. Please try again.");
          }}
          theme="outline"
          size="large"
          text="continue_with"
          shape="rectangular"
          width="100%"
        />
      </div>
      <p className="bottom-auth-text">
        Don't have an account? <Link to="/signup">Sign up</Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
