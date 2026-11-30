import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PhoneInput from "react-phone-number-input";
import { isValidPhoneNumber } from "libphonenumber-js";
import "react-phone-number-input/style.css";
import { countryRegionData } from "country-region-data";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Home,
  BriefcaseBusiness,
  X,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import ProfileSidebar from "../../components/Sidebar/Sidebar";
import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from "../../services/profileService";
import "./SavedAddresses.css";

const EMPTY_FORM = {
  label: "Home",
  fullName: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  zip: "",
  country: "India",
  isDefault: false,
};

const getAddressId = (address) => address._id || address.id;

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;
const COUNTRIES = countryRegionData
  .map(([name, code]) => ({
    name,
    code,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

const getCountryRegions = (countryCode) => {
  const country = countryRegionData.find((item) => item[1] === countryCode);

  return country ? country[2] : [];
};

const validateAddressForm = (form, countryCode) => {
  const errors = {};

  if (!form.fullName.trim()) {
    errors.fullName = "Please enter the recipient's full name.";
  }

  if (!form.phone) {
    errors.phone = "Please enter your phone number.";
  } else if (!isValidPhoneNumber(form.phone)) {
    errors.phone =
      "Please enter a valid phone number for the selected country.";
  }

  if (!form.address.trim()) {
    errors.address = "Please enter your street address.";
  }

  if (!form.city.trim()) {
    errors.city = "Please enter your city.";
  }

  if (!form.state.trim()) {
    errors.state = "Please select or enter your state.";
  }

  if (!form.zip.trim()) {
    errors.zip = "Please enter your PIN/postal code.";
  } else if (countryCode === "IN" && !/^[1-9][0-9]{5}$/.test(form.zip.trim())) {
    errors.zip = "Indian PIN code must contain exactly 6 digits.";
  } else if (
    countryCode !== "IN" &&
    !/^[a-zA-Z0-9][a-zA-Z0-9 -]{0,10}$/.test(form.zip.trim())
  ) {
    errors.zip = "Please enter a valid postal code.";
  }

  if (!form.country) {
    errors.country = "Please select your country.";
  }

  return errors;
};
const SavedAddresses = () => {
  const navigate = useNavigate();
  const [addressToDelete, setAddressToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [fieldErrors, setFieldErrors] = useState({});
  const [countryCode, setCountryCode] = useState("IN");
  const regions = getCountryRegions(countryCode);

  const loadAddresses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAddresses();
      const list = Array.isArray(data) ? data : data.addresses || [];

      setAddresses(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load saved addresses."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  // Open add address form
  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setCountryCode("IN");
    setFieldErrors({});
    setError("");
    setNotice("");
    setModalOpen(true);
  };

  // Open edit address form
  const openEditForm = (address) => {
    setEditingId(getAddressId(address));
    const selectedCountry = COUNTRIES.find(
      (country) => country.name === address.country,
    );

    setCountryCode(selectedCountry?.code || "IN");
    setFieldErrors({});
    setForm({
      label: address.label || "Home",
      fullName: address.fullName || address.name || "",
      phone: address.phone || address.contact || "",
      address: address.address || "",
      city: address.city || "",
      state: address.state || "",
      zip: address.zip || address.pincode || "",
      country: address.country || "India",
      isDefault: Boolean(address.isDefault),
    });

    setError("");
    setNotice("");
    setModalOpen(true);
  };
  const handleFormChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setNotice("");

    const validationErrors = validateAddressForm(form, countryCode);

    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        zip: form.zip.trim(),
        country: form.country.trim(),
      };

      if (editingId) {
        await updateAddress(editingId, payload);
      } else {
        await createAddress(payload);
      }

      setModalOpen(false);
      setForm({ ...EMPTY_FORM });
      setFieldErrors({});

      setNotice(
        editingId
          ? "Address updated successfully."
          : "Address added successfully.",
      );

      await loadAddresses();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save this address."));
    } finally {
      setSaving(false);
    }
  };
  const handleCountryChange = (event) => {
    const code = event.target.value;

    const selected = COUNTRIES.find((country) => country.code === code);

    setCountryCode(code);
    setForm((previous) => ({
      ...previous,
      country: selected?.name || "",
      phone: "",
      state: "",
      zip: "",
    }));
    setFieldErrors((previous) => ({
      ...previous,
      country: "",
      state: "",
      zip: "",
    }));
  };
  const handleDeleteAddress = async () => {
    if (!addressToDelete) return;

    const addressId = getAddressId(addressToDelete);

    if (!addressId) {
      setError("Unable to delete address: address ID is missing.");
      return;
    }

    try {
      setIsDeleting(true);
      setError("");
      setNotice("");

      await deleteAddress(addressId);

      setAddresses((prev) =>
        prev.filter((address) => getAddressId(address) !== addressId),
      );

      setAddressToDelete(null);
      setNotice("Address deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to delete address.",
      );
    } finally {
      setIsDeleting(false);
    }
  };
  const handleSetDefault = async (address) => {
    const id = getAddressId(address);

    if (!id) {
      setError("This address has no valid ID.");
      return;
    }

    setError("");
    setNotice("");

    try {
      const data = await updateAddress(id, {
        isDefault: true,
      });

      setNotice(data.message || "Default address updated.");

      await loadAddresses();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update the default address."));
    }
  };

  const formatAddress = (address) =>
    [
      address.address,
      address.city,
      address.state,
      address.zip || address.pincode,
      address.country,
    ]
      .filter(Boolean)
      .join(", ");

  return (
    <div className="saved-addresses-page">
      <HomeNavbar />

      {/* BREADCRUMB */}
      <nav className="sa-breadcrumb" aria-label="Breadcrumb">
        <button type="button" onClick={() => navigate("/home")}>
          Home
        </button>

        <span>/</span>

        <button type="button" onClick={() => navigate("/profile")}>
          My Account
        </button>

        <span>/</span>
        <span>Saved Addresses</span>
      </nav>

      {/* HERO */}
      <section className="sa-hero">
        <div className="sa-hero-image" />

        <div className="sa-hero-content">
          <span className="sa-eyebrow">YOUR BOOKSY ACCOUNT</span>

          <h1>
            Saved
            <br />
            Addresses
          </h1>

          <div className="sa-ornament" aria-hidden="true">
            <span />
            <b>❧</b>
            <span />
          </div>

          <p>
            Manage your delivery destinations and keep your next reading journey
            close.
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="sa-container">
        <ProfileSidebar activeItem="addresses" />

        <section className="sa-content">
          <header className="sa-heading">
            <div>
              <span className="sa-section-label">DELIVERY PREFERENCES</span>

              <h2>Manage Your Saved Addresses</h2>

              <p>Keep your delivery details ready for your next order.</p>
            </div>

            <span className="sa-heading-icon">
              <MapPin size={25} />
            </span>
          </header>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="sa-alert sa-alert-error" role="alert">
              {error}

              <button
                type="button"
                aria-label="Dismiss error"
                onClick={() => setError("")}
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {notice && (
            <div className="sa-alert sa-alert-success" role="status">
              {notice}

              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() => setNotice("")}
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* ADDRESS LIST */}
          {loading ? (
            <div className="sa-loading">
              <LoaderCircle size={27} className="sa-spinner" />

              <p>Loading your saved addresses...</p>
            </div>
          ) : (
            <div className="sa-address-grid">
              {addresses.map((address) => {
                const id = getAddressId(address);
                const isDefault = Boolean(address.isDefault);
                const label = address.label || "Address";
                const isWork = label.toLowerCase() === "work";

                return (
                  <article className="sa-address-card" key={id}>
                    <div className="sa-address-card-heading">
                      <span className="sa-address-icon">
                        {isWork ? (
                          <BriefcaseBusiness size={26} />
                        ) : (
                          <Home size={27} />
                        )}
                      </span>

                      <div className="sa-address-title">
                        <h3>{label}</h3>

                        {isDefault && (
                          <span className="sa-default-badge">
                            <CheckCircle2 size={13} />
                            Default
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="sa-address-details">
                      <strong>
                        {address.fullName || address.name || "Recipient"}
                      </strong>

                      <p>{formatAddress(address) || "No address provided"}</p>

                      {(address.phone || address.contact) && (
                        <p className="sa-address-phone">
                          Phone: {address.phone || address.contact}
                        </p>
                      )}
                    </div>

                    <div className="sa-address-card-actions">
                      <button
                        type="button"
                        className="sa-edit-btn"
                        onClick={() => openEditForm(address)}
                      >
                        <Pencil size={14} />
                        Edit Address
                      </button>

                      {!isDefault && (
                        <button
                          type="button"
                          className="sa-default-btn"
                          onClick={() => handleSetDefault(address)}
                        >
                          Set as Default
                        </button>
                      )}

                      <button
                        type="button"
                        className="sa-delete-btn"
                        onClick={() => setAddressToDelete(address)}
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}

              {/* ADD ADDRESS CARD */}
              <button
                type="button"
                className="sa-add-card"
                onClick={openAddForm}
              >
                <span className="sa-add-icon">
                  <Plus size={29} />
                </span>

                <strong>Add New Address</strong>

                <span className="sa-add-description">
                  Save another delivery destination
                </span>

                <span className="sa-add-cta">
                  Add Address <ArrowRight size={15} />
                </span>
              </button>
            </div>
          )}
        </section>
      </main>

      {/* ADD / EDIT ADDRESS MODAL */}
      {modalOpen && (
        <div
          className="sa-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setModalOpen(false);
            }
          }}
        >
          <section
            className="sa-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sa-modal-title"
          >
            <header className="sa-modal-header">
              <div>
                <span className="sa-section-label">DELIVERY DETAILS</span>

                <h2 id="sa-modal-title">
                  {editingId ? "Edit Address" : "Add New Address"}
                </h2>
              </div>

              <button
                type="button"
                className="sa-modal-close"
                aria-label="Close form"
                disabled={saving}
                onClick={() => setModalOpen(false)}
              >
                <X size={20} />
              </button>
            </header>

            <form className="sa-form" onSubmit={handleSubmit}>
              <label>
                Address label
                <select
                  name="label"
                  value={form.label}
                  onChange={handleFormChange}
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              <label>
                Recipient name
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleFormChange}
                  placeholder="Enter full name"
                  autoComplete="name"
                />
                {fieldErrors.fullName && (
                  <span className="sa-field-error">{fieldErrors.fullName}</span>
                )}
              </label>

              <label>
                Phone number
                <PhoneInput
                  international
                  country={countryCode}
                  value={form.phone || undefined}
                  onChange={(value) => {
                    setForm((prev) => ({ ...prev, phone: value || "" }));

                    setFieldErrors((prev) => ({
                      ...prev,
                      phone: "",
                    }));
                  }}
                  className="sa-phone-input"
                  placeholder="Enter phone number"
                />
                {fieldErrors.phone && (
                  <span className="sa-field-error">{fieldErrors.phone}</span>
                )}
              </label>

              <label>
                Street address
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleFormChange}
                  placeholder="House number, street, area"
                  rows={3}
                  autoComplete="street-address"
                />
                {fieldErrors.address && (
                  <span className="sa-field-error">{fieldErrors.address}</span>
                )}
              </label>

              <div className="sa-form-row">
                <label>
                  City
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleFormChange}
                    placeholder="Enter city"
                    autoComplete="address-level2"
                  />
                  {fieldErrors.city && (
                    <span className="sa-field-error">{fieldErrors.city}</span>
                  )}
                </label>

                <label>
                  State / Region
                  {regions.length > 0 ? (
                    <select
                      name="state"
                      value={form.state}
                      onChange={handleFormChange}
                    >
                      <option value="">Select State</option>
                      {regions.map((region) => (
                        <option key={region[1]} value={region[0]}>
                          {region[0]}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      name="state"
                      value={form.state}
                      onChange={handleFormChange}
                      placeholder="Enter state / region"
                      autoComplete="address-level1"
                    />
                  )}
                  {fieldErrors.state && (
                    <span className="sa-field-error">{fieldErrors.state}</span>
                  )}
                </label>
              </div>

              <div className="sa-form-row">
                <label>
                  PIN / Postal code
                  <input
                    name="zip"
                    type="text"
                    inputMode="numeric"
                    value={form.zip}
                    onChange={handleFormChange}
                    placeholder={
                      countryCode === "IN" ? "6-digit PIN code" : "Postal code"
                    }
                    autoComplete="postal-code"
                    maxLength={countryCode === "IN" ? 6 : 12}
                  />
                  {fieldErrors.zip && (
                    <span className="sa-field-error">{fieldErrors.zip}</span>
                  )}
                </label>

                <label>
                  Country
                  <select
                    name="country"
                    value={countryCode}
                    onChange={handleCountryChange}
                  >
                    <option value="">Select Country</option>
                    {COUNTRIES.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.country && (
                    <span className="sa-field-error">
                      {fieldErrors.country}
                    </span>
                  )}
                </label>
              </div>

              <label className="sa-default-checkbox">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={form.isDefault}
                  onChange={handleFormChange}
                />
                Set this as my default delivery address
              </label>

              {error && (
                <p className="sa-form-error" role="alert">
                  {error}
                </p>
              )}

              <div className="sa-form-actions">
                <button
                  type="button"
                  className="sa-cancel-btn"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="sa-save-btn" disabled={saving}>
                  {saving ? (
                    <>
                      <LoaderCircle size={16} className="sa-spinner" />
                      Saving...
                    </>
                  ) : editingId ? (
                    "Save Changes"
                  ) : (
                    "Save Address"
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {addressToDelete && (
        <div
          className="booksy-delete-overlay"
          onClick={() => {
            if (!isDeleting) setAddressToDelete(null);
          }}
        >
          <div
            className="booksy-delete-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-address-title"
          >
            <button
              type="button"
              className="booksy-delete-close"
              onClick={() => setAddressToDelete(null)}
              disabled={isDeleting}
              aria-label="Close confirmation"
            >
              &times;
            </button>

            <div className="booksy-delete-icon">
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="m19 6-1 14H6L5 6" />
                <path d="M10 11v5M14 11v5" />
              </svg>
            </div>

            <h2 id="delete-address-title">Delete this address?</h2>

            <p className="booksy-delete-message">
              Are you sure you want to delete this address? This action cannot
              be undone.
            </p>

            <div className="booksy-delete-address">
              <span className="booksy-delete-address-label">
                {addressToDelete.label || "Saved address"}
              </span>

              <strong>{addressToDelete.fullName}</strong>

              <p>{addressToDelete.address}</p>

              <p>
                {[
                  addressToDelete.city,
                  addressToDelete.state,
                  addressToDelete.zip,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>

              <p>{addressToDelete.country || "India"}</p>
            </div>

            <div className="booksy-delete-actions">
              <button
                type="button"
                className="booksy-delete-cancel"
                onClick={() => setAddressToDelete(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="booksy-delete-confirm"
                onClick={handleDeleteAddress}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default SavedAddresses;
