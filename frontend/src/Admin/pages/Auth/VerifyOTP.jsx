import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import AdminAuthLayout from "../../components/AuthLayout/AdminAuthLayout";
import { verifyAdminOTP } from "../../services/adminAuthService";

import "./AdminAuth.css";

const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";

  const inputRefs = useRef([]);

  const [otp, setOtp] = useState([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) {
      return;
    }

    const newOtp = [...otp];

    newOtp[index] = value;

    setOtp(newOtp);
    setError("");

    if (value && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (
      e.key === "Backspace" &&
      !otp[index] &&
      index > 0
    ) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const enteredOtp = otp.join("");

    if (!email) {
      setError(
        "Email information is missing. Please try again."
      );
      return;
    }

    if (enteredOtp.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await verifyAdminOTP(
        email,
        enteredOtp
      );

      if (response.success) {
        navigate("/admin/reset-password", {
          state: {
            email,
            otp: enteredOtp,
          },
        });
      }
    } catch (error) {
      console.error("Admin OTP verification error:", error);

      setError(
        error.response?.data?.message ||
          "Invalid or expired OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminAuthLayout
      title="Verify OTP"
      description={`Enter the 6-digit code sent to ${
        email || "your registered admin email"
      }`}
      leftTitle={
        <>
          Two-step
          <br />
          verification.
        </>
      }
      leftDescription="We have dispatched a 6-digit one-time passcode to your registered admin email address."
      showLock={true}
    >
      <form
        className="admin-form"
        onSubmit={handleSubmit}
      >
        <div className="admin-form-group">
          <label>
            SECURITY CODE
          </label>

          <div className="admin-otp-container">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(element) =>
                  (inputRefs.current[index] = element)
                }
                className="admin-otp-input"
                type="text"
                inputMode="numeric"
                maxLength="1"
                value={digit}
                onChange={(e) =>
                  handleChange(
                    e.target.value,
                    index
                  )
                }
                onKeyDown={(e) =>
                  handleKeyDown(e, index)
                }
              />
            ))}
          </div>

          {error && (
            <div className="admin-auth-error">
              {error}
            </div>
          )}

          <div className="admin-otp-info">
            <span>
              Didn't receive code?
            </span>

            <button
              type="button"
              className="admin-resend"
            >
              ◷ Resend in 0:45
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="admin-submit-button"
          disabled={loading}
        >
          {loading
            ? "Verifying..."
            : "Verify & Proceed →"}
        </button>

        <div className="admin-bottom-text">
          <button
            type="button"
            className="admin-bottom-link"
            onClick={() =>
              navigate("/admin/login")
            }
          >
            ← Back to Log in
          </button>

          {"    "}

          <button
            type="button"
            className="admin-bottom-link"
            onClick={() =>
              navigate("/admin/forgot-password")
            }
          >
            Change email address
          </button>
        </div>
      </form>
    </AdminAuthLayout>
  );
};

export default VerifyOTP;