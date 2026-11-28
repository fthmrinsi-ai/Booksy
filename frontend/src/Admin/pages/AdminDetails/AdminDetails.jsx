import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  UserRound,
  Mail,
  CalendarDays,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import Sidebar from "../../components/Sidebar/Sidebar";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";

import {
  getAdminDetails,
  changeAdminPassword,
} from "../../services/adminAuthService";

import "./AdminDetails.css";

const AdminDetails = () => {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const response = await getAdminDetails();
        setAdmin(response.admin);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load admin details");
      } finally {
        setLoading(false);
      }
    };

    fetchAdmin();
  }, []);

  const passwordRules = [
    {
      label: "At least 8 characters",
      valid: newPassword.length >= 8,
    },
    {
      label: "One uppercase letter",
      valid: /[A-Z]/.test(newPassword),
    },
    {
      label: "One lowercase letter",
      valid: /[a-z]/.test(newPassword),
    },
    {
      label: "One number",
      valid: /\d/.test(newPassword),
    },
    {
      label: "One special character",
      valid: /[^A-Za-z\d]/.test(newPassword),
    },
  ];

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all password fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match");
      return;
    }

    if (passwordRules.some((rule) => !rule.valid)) {
      setError("Please create a password that meets all security requirements");
      return;
    }

    try {
      setSaving(true);

      const response = await changeAdminPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setMessage(response.message);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");
        navigate("/admin/login", { replace: true });
      }, 1800);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to change password");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-details-page">
        <Sidebar />
        <AdminNavbar />
        <main className="admin-details-content">
          <div className="admin-details-loading">Loading admin details...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-details-page">
      <Sidebar />
      <AdminNavbar />

      <main className="admin-details-content">
        <div className="admin-details-header">
          <div>
            <h1>Admin Details</h1>
            <p>Manage your administrator account and security settings.</p>
          </div>

          <div className="admin-details-header-icon">
            <ShieldCheck size={25} />
          </div>
        </div>

        <section className="admin-profile-card">
          <div className="admin-profile-top">
            <div className="admin-profile-avatar">
              {admin?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div>
              <h2>{admin?.name}</h2>
              <span className="admin-role-label">
                <ShieldCheck size={14} />
                Administrator
              </span>
            </div>
          </div>

          <div className="admin-profile-details">
            <div className="admin-info-item">
              <div className="admin-info-icon">
                <UserRound size={19} />
              </div>

              <div>
                <span>Full Name</span>
                <strong>{admin?.name || "Not available"}</strong>
              </div>
            </div>

            <div className="admin-info-item">
              <div className="admin-info-icon">
                <Mail size={19} />
              </div>

              <div>
                <span>Email Address</span>
                <strong>{admin?.email || "Not available"}</strong>
              </div>
            </div>

            <div className="admin-info-item">
              <div className="admin-info-icon">
                <CalendarDays size={19} />
              </div>

              <div>
                <span>Account Created</span>
                <strong>
                  {admin?.createdAt
                    ? new Date(admin.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })
                    : "Not available"}
                </strong>
              </div>
            </div>
          </div>
        </section>

        <section className="admin-security-card">
          <div className="admin-security-heading">
            <div className="admin-security-heading-icon">
              <LockKeyhole size={22} />
            </div>

            <div>
              <h2>Password & Security</h2>
              <p>Update your password to keep your admin account secure.</p>
            </div>
          </div>

          {error && (
            <div className="admin-password-alert error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div className="admin-password-alert success">
              <CheckCircle size={18} />
              <span>{message}</span>
            </div>
          )}

          <form className="admin-password-form" onSubmit={handlePasswordChange}>
            <div className="admin-password-field">
              <label>Current Password</label>

              <div className="admin-password-input">
                <input
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter your current password"
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  aria-label="Toggle current password visibility"
                >
                  {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="admin-password-field">
              <label>New Password</label>

              <div className="admin-password-input">
                <input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter your new password"
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  aria-label="Toggle new password visibility"
                >
                  {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="admin-password-field">
              <label>Confirm New Password</label>

              <div className="admin-password-input">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="admin-password-rules">
              <h3>Password Requirements</h3>

              <div className="admin-password-rules-list">
                {passwordRules.map((rule) => (
                  <div className={rule.valid ? "valid" : ""} key={rule.label}>
                    <CheckCircle size={15} />
                    <span>{rule.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-password-actions">
              <button
                type="submit"
                className="admin-change-password-btn"
                disabled={saving || Boolean(message)}
              >
                {saving ? "Updating Password..." : "Change Password"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};

export default AdminDetails;
