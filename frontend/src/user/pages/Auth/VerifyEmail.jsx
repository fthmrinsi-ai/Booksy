import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { verifyChangePasswordOTP } from "../../services/passwordService";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { verifyEmail } from "../../services/authService";
import "./auth.css";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const inputsRef = useRef([]);
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(48);
  const [error, setError] = useState("");
  const purpose = location.state?.purpose;
  const isChangePassword = purpose === "change-password";
  const email = location.state?.email || "";

  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;

    setCode(newCode);
    setError("");

    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const enteredCode = code.join("");

    if (enteredCode.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    if (!email) {
      setError("Email information is missing. Please signup again.");
      return;
    }

    try {
      const response = isChangePassword
        ? await verifyChangePasswordOTP(enteredCode)
        : await verifyEmail(email, enteredCode);
      if (response.success) {
        if (isChangePassword) {
          // Use your existing logout cleanup here if it clears
          // the stored JWT and user authentication state.
          navigate("/login", {
            replace: true,
            state: {
              message: "Password changed successfully. Please log in again.",
            },
          });
        } else {
          navigate("/login", { replace: true });
        }
      }
    } catch (error) {
      console.error("Email verification error:", error);
      setError(error.response?.data?.message || "Invalid or expired OTP.");
    }
  };

  const resendCode = async () => {
    if (timer > 0) return;
    setError("");
    setTimer(48);
    setCode(["", "", "", "", "", ""]);

    setTimeout(() => {
      inputsRef.current[0]?.focus();
    }, 100);
  };

  return (
    <AuthLayout
      imageTitle="Secure your"
      imageItalic="sanctuary."
      quote="A room without books is like a body without a soul."
      author="CICERO"
    >
      <Link to="/signup" className="back-link">
        ← Back
      </Link>

      {/* ERROR */}
      {error && <div className="auth-error">{error}</div>}

      <div className="auth-heading verify-heading">
        <h2>
          {isChangePassword ? "Verify password change" : "Verify your email"}
        </h2>
        <p>
          {isChangePassword
            ? `We sent a verification code to ${email}. Enter it to confirm your password change.`
            : `We sent a 6-digit verification code to ${email}. Enter the code below to verify your email.`}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <label className="code-label">6-Digit Verification Code</label>

        <div className="code-inputs">
          {code.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputsRef.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength="1"
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={digit ? "code-box filled" : "code-box"}
            />
          ))}
        </div>
        <button className="auth-submit verify-button" type="submit">
          {isChangePassword ? "Confirm Password Change" : "Verify Email"}
          <span>→</span>
        </button>
      </form>

      <div className="resend-row">
        <span>Didn't receive the code?</span>

        {timer > 0 ? (
          <span className="timer">
            ◷ Resend in 0:
            {timer.toString().padStart(2, "0")}
          </span>
        ) : (
          <button type="button" className="resend-btn" onClick={resendCode}>
            Resend code
          </button>
        )}
      </div>

      <div className="verify-bottom"></div>

      <Link to="/login" className="return-login">
        ↪ Return to Log in
      </Link>
    </AuthLayout>
  );
};

export default VerifyEmail;
