import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import profileCover from "../../../assets/profile-cover.jpg";
import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";

import {
  getProfile,
  updateProfile,
  requestEmailChange,
  verifyEmailChange,
} from "../../services/profileService";

import "./EditProfile.css";

const EditProfile = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    contact: "",
    email: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "",
  });

  const [profileImage, setProfileImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showEmailOTP, setShowEmailOTP] = useState(false);
  const [emailOTP, setEmailOTP] = useState("");
  const [emailChangeLoading, setEmailChangeLoading] = useState(false);
  const [emailChangeError, setEmailChangeError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await getProfile();

        if (response.success) {
          const user = response.user;

          const nameParts = (user.name || "").trim().split(" ");

          setFormData({
            firstName: nameParts[0] || "",
            lastName: nameParts.slice(1).join(" ") || "",
            contact: user.contact || "",
            email: user.email || "",
            address: user.address || "",
            city: user.city || "",
            state: user.state || "",
            zip: user.zip || "",
            country: user.country || "",
          });

          setProfileImage(user.profileImage || "");
        }
      } catch (error) {
        setError(error.response?.data?.message || "Unable to load profile");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    setError("");

    if (!formData.firstName.trim()) {
      setError("First name is required");
      return;
    }

    if (!formData.email.trim()) {
      setError("Email is required");
      return;
    }

    try {
      const fullName =
        `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();

      const storedUser = localStorage.getItem("user");

      const currentEmail = storedUser
        ? JSON.parse(storedUser).email?.trim().toLowerCase()
        : "";

      const newEmail = formData.email.trim().toLowerCase();

      if (newEmail !== currentEmail) {
        setEmailChangeLoading(true);
        setEmailChangeError("");

        const response = await requestEmailChange(newEmail);

        if (response.success) {
          setShowEmailOTP(true);
          setEmailOTP("");
        }

        setEmailChangeLoading(false);

        return;
      }

      setSaving(true);

      const response = await updateProfile({
        name: fullName,
        email: newEmail,
        contact: formData.contact.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        zip: formData.zip.trim(),
        country: formData.country.trim(),
      });

      if (response.success) {
        localStorage.setItem("user", JSON.stringify(response.user));

        navigate("/profile", {
          replace: true,
        });
      }
    } catch (error) {
      setEmailChangeLoading(false);
      setSaving(false);

      setError(error.response?.data?.message || "Profile update failed");
    }
  };

  const handleVerifyEmailOTP = async () => {
    if (!/^\d{6}$/.test(emailOTP)) {
      setEmailChangeError("Please enter the 6-digit OTP");
      return;
    }

    try {
      setEmailChangeLoading(true);
      setEmailChangeError("");

      // Verify OTP and update the email in the database
      const response = await verifyEmailChange(emailOTP);

      if (!response.success) {
        setEmailChangeError(response.message || "Unable to verify OTP");
        return;
      }

      // Save the other profile fields separately.
      // Do not send email through updateProfile.
      const fullName =
        `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();

      const profileResponse = await updateProfile({
        name: fullName,
        contact: formData.contact.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        zip: formData.zip.trim(),
        country: formData.country.trim(),
      });

      if (!profileResponse.success) {
        setError(
          profileResponse.message ||
            "Email changed, but profile update failed.",
        );
        return;
      }
      localStorage.setItem("user", JSON.stringify(profileResponse.user));

      setShowEmailOTP(false);
      setEmailOTP("");

      navigate("/profile", { replace: true });
    } catch (error) {
      setEmailChangeError(
        error.response?.data?.message || "Invalid or expired OTP",
      );
    } finally {
      setEmailChangeLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <HomeNavbar />

        <div className="edit-profile-loading">Loading profile...</div>

        <Footer />
      </>
    );
  }

  return (
    <div className="edit-profile-page">
      <HomeNavbar />

      <main className="edit-profile-container">
        {/*PAGE HEADING */}
        <div className="edit-profile-heading">
          <h1>Edit Profile</h1>
          <p>Update your personal information</p>
        </div>

        {/*PROFILE CARD  */}
        <div className="edit-profile-card">
          {/* Cover Image */}
          <div className="profile-cover">
            <img src={profileCover} alt="Profile cover" />
          </div>

          {/* Profile Header */}
          <div className="profile-header">
            <div className="profile-avatar">
              {" "}
              <span>{formData.firstName?.charAt(0)?.toUpperCase() || "U"}</span>
            </div>

            <div className="profile-header-info">
              <h2>
                {formData.firstName} {formData.lastName}
              </h2>

              <p>
                {formData.state || "State"}, {formData.country || "Country"}
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="profile-divider"></div>

          {/*  PERSONAL DETAILS */}
          <section className="personal-details">
            <div className="section-title">
              <h3>Personal details</h3>
              <span>* Required fields</span>
            </div>

            {error && <div className="edit-profile-error">{error}</div>}

            {/* Row 1 */}
            <div className="form-row">
              <div className="form-group">
                <label>
                  FIRST NAME <span>*</span>
                </label>

                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="First name"
                />
              </div>

              <div className="form-group">
                <label>LAST NAME</label>

                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Last name"
                />
              </div>
            </div>

            {/* Row 2 */}
            <div className="form-row">
              <div className="form-group">
                <label>
                  MOBILE NUMBER <span>*</span>
                </label>

                <input
                  type="text"
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                  placeholder="+91 00000 00000"
                />
              </div>

              <div className="form-group">
                <label>
                  EMAIL ID <span>*</span>
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@gmail.com"
                />
              </div>
            </div>

            {/* Address */}
            <div className="form-group full-width">
              <label>STREET ADDRESS / DELIVERY ADDRESS</label>

              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter your address"
              />
            </div>

            {/* Row 3 */}
            <div className="form-row">
              <div className="form-group">
                <label>CITY</label>

                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                >
                  <option value="">Select city</option>
                  <option value="Malappuram">Malappuram</option>
                  <option value="Kozhikode">Kozhikode</option>
                  <option value="Kochi">Kochi</option>
                  <option value="Thiruvananthapuram">Thiruvananthapuram</option>
                  <option value="Dubai">Dubai</option>
                </select>
              </div>

              <div className="form-group">
                <label>STATE / PROVINCE</label>

                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="State / Province"
                />
              </div>
            </div>

            {/* Row 4 */}
            <div className="form-row">
              <div className="form-group">
                <label>ZIP / POSTAL CODE</label>

                <input
                  type="text"
                  name="zip"
                  value={formData.zip}
                  onChange={handleChange}
                  placeholder="00000"
                />
              </div>

              <div className="form-group">
                <label>COUNTRY</label>

                <select
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                >
                  <option value="">Select country</option>

                  <option value="India">India</option>

                  <option value="United Arab Emirates">
                    United Arab Emirates
                  </option>

                  <option value="United States">United States</option>

                  <option value="United Kingdom">United Kingdom</option>
                </select>
              </div>
            </div>

            {/* Save Button */}
            <div className="save-section">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || emailChangeLoading}
              >
                {saving
                  ? "Saving..."
                  : emailChangeLoading
                    ? "Sending OTP..."
                    : "Save Changes"}
              </button>
            </div>
          </section>
        </div>
      </main>

      {/* EMAIL OTP POPUP  */}
      {showEmailOTP && (
        <div className="email-otp-overlay">
          <div className="email-otp-modal">
            <h2>Verify New Email</h2>

            <p>We sent a verification OTP to:</p>

            <strong>{formData.email}</strong>

            <input
              type="text"
              value={emailOTP}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "").slice(0, 6);

                setEmailOTP(value);
              }}
              placeholder="Enter 6-digit OTP"
              maxLength={6}
            />

            {emailChangeError && (
              <p className="email-otp-error">{emailChangeError}</p>
            )}

            <div className="email-otp-buttons">
              <button
                type="button"
                onClick={() => {
                  setShowEmailOTP(false);
                  setEmailOTP("");
                  setEmailChangeError("");
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleVerifyEmailOTP}
                disabled={emailChangeLoading}
              >
                {emailChangeLoading ? "Verifying..." : "Verify OTP"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default EditProfile;
