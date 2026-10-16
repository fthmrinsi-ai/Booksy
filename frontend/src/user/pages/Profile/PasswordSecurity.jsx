import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { requestChangePasswordOTP } from "../../services/passwordService";
import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import "./PasswordSecurity.css";
import ProfileSidebar from "../../components/Sidebar/Sidebar";
import Footer from "../../components/Footer/Footer";
const PasswordSecurity = () => {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [visible, setVisible] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const updateField = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setMessage("");
  };

  const toggleVisibility = (field) => {
    setVisible({ ...visible, [field]: !visible[field] });
  };

  const passwordRules = [
    { label: "At least 8 characters", valid: form.newPassword.length >= 8 },
    { label: "One uppercase letter", valid: /[A-Z]/.test(form.newPassword) },
    { label: "One lowercase letter", valid: /[a-z]/.test(form.newPassword) },
    { label: "One number", valid: /\d/.test(form.newPassword) },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9]/.test(form.newPassword),
    },
  ];

  const strength = passwordRules.filter((rule) => rule.valid).length;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (strength !== passwordRules.length) {
      setMessageType("error");
      setMessage("Please meet all password requirements.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setMessageType("error");
      setMessage("Your new passwords do not match.");
      return;
    }

    if (form.currentPassword === form.newPassword) {
      setMessageType("error");
      setMessage("Your new password must differ from your current password.");
      return;
    }

    try {
      setLoading(true);

      const response = await requestChangePasswordOTP({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      });

      if (response.success) {
        navigate("/verify-email", {
          state: {
            email: response.email,
            purpose: "change-password",
          },
        });
      }
    } catch (error) {
      setMessageType("error");
      setMessage(
        error.response?.data?.message ||
          "Unable to send the verification code. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutOtherSessions = () => {
    setMessageType("error");
    setMessage(
      "Connect this action to a backend endpoint that revokes other sessions.",
    );
  };

  return (
    <div className="security-page">
      <HomeNavbar />

      {/* Account hero */}
      <section className="security-hero">
        <div className="security-hero-overlay" />
        <div className="security-hero-content">
          <span className="security-eyebrow">MY ACCOUNT</span>
          <h1>
            Your Privacy,
            <br />
            Your Peace of Mind
          </h1>
          <div className="security-gold-divider">
            <span />
            ❧
            <span />
          </div>
          <p>
            Keep your account safe and secure.
            <br />
            Your reading journey matters to us.
          </p>
        </div>
      </section>

      <main className="security-layout">
        {/* Account sidebar */}
        <ProfileSidebar />
        {/* Main content */}
        <div className="security-main">
          <section className="security-card password-card">
            <div className="security-card-heading">
              <div>
                <span className="security-eyebrow">ACCOUNT PROTECTION</span>
                <h2>Security & Password</h2>
                <p>
                  Update your password regularly to help protect your account.
                </p>
              </div>
              <div className="security-heading-icon">♙</div>
            </div>

            <div className="security-notice">
              <span>◇</span>
              <p>
                Choose a strong password that you do not use on other websites.
              </p>
            </div>

            {message && (
              <div className={`security-message ${messageType}`} role="status">
                {message}
              </div>
            )}

            <form className="security-form" onSubmit={handleSubmit}>
              <div className="security-field">
                <label htmlFor="currentPassword">Current Password</label>
                <div className="security-input-wrap">
                  <span className="security-input-icon">♙</span>
                  <input
                    id="currentPassword"
                    name="currentPassword"
                    type={visible.current ? "text" : "password"}
                    placeholder="Enter current password"
                    value={form.currentPassword}
                    onChange={updateField}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => toggleVisibility("current")}
                    aria-label={
                      visible.current ? "Hide password" : "Show password"
                    }
                  >
                    {visible.current ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="security-field">
                <label htmlFor="newPassword">New Password</label>
                <div className="security-input-wrap">
                  <span className="security-input-icon">♙</span>
                  <input
                    id="newPassword"
                    name="newPassword"
                    type={visible.new ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={form.newPassword}
                    onChange={updateField}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => toggleVisibility("new")}
                    aria-label={visible.new ? "Hide password" : "Show password"}
                  >
                    {visible.new ? "Hide" : "Show"}
                  </button>
                </div>

                {form.newPassword && (
                  <div className="password-strength">
                    <div className="strength-bars">
                      {[1, 2, 3, 4, 5].map((bar) => (
                        <span
                          key={bar}
                          className={
                            bar <= strength ? `filled level-${strength}` : ""
                          }
                        />
                      ))}
                    </div>
                    <small>
                      {strength <= 2
                        ? "Weak password"
                        : strength <= 4
                          ? "Almost there"
                          : "Strong password"}
                    </small>
                  </div>
                )}

                <div className="password-rules">
                  {passwordRules.map((rule) => (
                    <span
                      key={rule.label}
                      className={rule.valid ? "rule-valid" : ""}
                    >
                      {rule.valid ? "✓" : "○"} {rule.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="security-field">
                <label htmlFor="confirmPassword">Confirm New Password</label>
                <div className="security-input-wrap">
                  <span className="security-input-icon">♙</span>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={visible.confirm ? "text" : "password"}
                    placeholder="Re-enter your new password"
                    value={form.confirmPassword}
                    onChange={updateField}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => toggleVisibility("confirm")}
                    aria-label={
                      visible.confirm ? "Hide password" : "Show password"
                    }
                  >
                    {visible.confirm ? "Hide" : "Show"}
                  </button>
                </div>

                {form.confirmPassword && (
                  <small
                    className={
                      form.confirmPassword === form.newPassword
                        ? "match-message"
                        : "mismatch-message"
                    }
                  >
                    {form.confirmPassword === form.newPassword
                      ? "✓ Passwords match"
                      : "Passwords do not match"}
                  </small>
                )}
              </div>

              <div className="security-form-actions">
                <button
                  type="button"
                  className="security-cancel-button"
                  onClick={() => {
                    setForm({
                      currentPassword: "",
                      newPassword: "",
                      confirmPassword: "",
                    });
                    setMessage("");
                  }}
                >
                  Clear
                </button>

                <button
                  type="submit"
                  className="security-save-button"
                  disabled={loading}
                >
                  {loading ? "Updating..." : "Update Password →"}
                </button>
              </div>
            </form>
          </section>

          {/* Security tips */}
          <section className="security-card tips-card">
            <div className="security-card-heading">
              <div>
                <span className="security-eyebrow">STAY PROTECTED</span>
                <h2>Security Tips</h2>
              </div>
              <span className="security-tip-icon">♢</span>
            </div>

            <div className="security-tips-grid">
              <article>
                <span>♧</span>
                <h3>Use a Strong Password</h3>
                <p>Mix letters, numbers, and symbols for better protection.</p>
              </article>
              <article>
                <span>◇</span>
                <h3>Keep It Private</h3>
                <p>Never share your password with anyone.</p>
              </article>
              <article>
                <span>♧</span>
                <h3>Stay Alert</h3>
                <p>
                  Contact support if you notice unfamiliar account activity.
                </p>
              </article>
            </div>
          </section>

          {/* Session security */}
          <section className="security-card sessions-card">
            <div className="session-device-icon">▣</div>
            <div className="session-device-copy">
              <h3>Session Security</h3>
              <p>
                Sign out of other devices if you think someone else has accessed
                your account.
              </p>
            </div>
            <button
              type="button"
              className="security-secondary-button"
              onClick={handleLogoutOtherSessions}
            >
              Manage Sessions
            </button>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PasswordSecurity;
