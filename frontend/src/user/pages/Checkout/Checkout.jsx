import { useEffect, useState } from "react";
import { FiEdit2, FiPlus, FiTrash2, FiCheck } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import { createOrder } from "../../services/orderService";
import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from "../../services/profileService";
import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import "./Checkout.css";

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?.id || user?._id;
  const [checkoutItems, setCheckoutItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [error, setError] = useState("");
  const [orderLoading, setOrderLoading] = useState(false);
  const [addressForm, setAddressForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "India",
    isDefault: false,
  });

  useEffect(() => {
    const buyNowItem = JSON.parse(localStorage.getItem("buyNowItem"));
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (location.state?.fromBuyNow && buyNowItem) {
      setCheckoutItems([
        {
          ...buyNowItem,
          quantity: buyNowItem.quantity || 1,
        },
      ]);
    } else {
      localStorage.removeItem("buyNowItem");
      setCheckoutItems(cart);
    }
  }, [location]);

  useEffect(() => {
    const loadAddresses = async () => {
      try {
        const response = await getAddresses();

        if (response.success) {
          const savedAddresses = response.addresses || [];

          setAddresses(savedAddresses);

          const defaultAddress = savedAddresses.find(
            (address) => address.isDefault,
          );

          if (defaultAddress) {
            setSelectedAddressId(defaultAddress._id);
          } else if (savedAddresses.length > 0) {
            setSelectedAddressId(savedAddresses[0]._id);
          } else {
            setSelectedAddressId("");
          }
        }
      } catch (error) {
        console.error("Load addresses error:", error);

        setAddresses([]);
        setSelectedAddressId("");
      }
    };

    loadAddresses();
  }, []);

  const handleAddressChange = (e) => {
    const { name, value, type, checked } = e.target;

    setAddressForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAddAddress = () => {
    setEditingAddressId(null);

    setAddressForm({
      label: "Home",
      fullName: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zip: "",
      country: "India",
      isDefault: addresses.length === 0,
    });

    setShowAddressForm(true);
    setError("");
  };

  const handleEditAddress = (address) => {
    setEditingAddressId(address._id);

    setAddressForm({
      label: address.label || "Home",
      fullName: address.fullName || "",
      phone: address.phone || "",
      address: address.address || "",
      city: address.city || "",
      state: address.state || "",
      zip: address.zip || "",
      country: address.country || "India",
      isDefault: address.isDefault || false,
    });

    setShowAddressForm(true);
    setError("");
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();

    if (!userId) {
      setError("Please login before adding an address.");
      return;
    }

    if (
      !addressForm.fullName.trim() ||
      !addressForm.phone.trim() ||
      !addressForm.address.trim() ||
      !addressForm.city.trim() ||
      !addressForm.state.trim() ||
      !addressForm.zip.trim()
    ) {
      setError("Please fill in all address fields.");
      return;
    }

    try {
      setError("");

      let response;

      if (editingAddressId) {
        response = await updateAddress(editingAddressId, addressForm);
      } else {
        response = await createAddress(addressForm);
      }
      if (!response.success) {
        setError(response.message || "Failed to save address.");
        return;
      }

      const addressResponse = await getAddresses();

      if (addressResponse.success) {
        const updatedAddresses = addressResponse.addresses || [];

        setAddresses(updatedAddresses);

        if (response.address?._id) {
          setSelectedAddressId(response.address._id);
        } else {
          const defaultAddress = updatedAddresses.find(
            (address) => address.isDefault,
          );

          setSelectedAddressId(
            defaultAddress?._id || updatedAddresses[0]?._id || "",
          );
        }
      }

      setShowAddressForm(false);
      setEditingAddressId(null);
      setError("");
    } catch (error) {
      console.error("Save address error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to save address. Please try again.",
      );
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!id) {
      return;
    }

    try {
      setError("");

      const response = await deleteAddress(id);

      if (!response.success) {
        setError(response.message || "Failed to delete address.");
        return;
      }

      const addressResponse = await getAddresses();

      if (addressResponse.success) {
        const updatedAddresses = addressResponse.addresses || [];

        setAddresses(updatedAddresses);

        if (selectedAddressId === id) {
          const defaultAddress = updatedAddresses.find(
            (address) => address.isDefault,
          );

          setSelectedAddressId(
            defaultAddress?._id || updatedAddresses[0]?._id || "",
          );
        }
      }
    } catch (error) {
      console.error("Delete address error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to delete address. Please try again.",
      );
    }
  };

  const subtotal = checkoutItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 1),
    0,
  );

  const discount = checkoutItems.reduce((total, item) => {
    const price = Number(item.price || 0);
    const quantity = Number(item.quantity || 1);
    const discountPercentage = Number(item.discount || 0);

    return total + (price * discountPercentage * quantity) / 100;
  }, 0);

  const TAX_RATE = 0.05;
  const taxableAmount = Math.max(subtotal - discount, 0);
  const tax = taxableAmount * TAX_RATE;
  const shipping = 0;
  const finalTotal = taxableAmount + tax + shipping;
  const handlePlaceOrder = async () => {
    setError("");

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!userId) {
      setError("User information not found. Please login again.");
      return;
    }

    if (checkoutItems.length === 0) {
      setError("Your checkout is empty.");
      return;
    }

    if (!selectedAddressId) {
      setError("Please select or add a delivery address.");
      return;
    }

    if (paymentMethod !== "COD") {
      setError("Please select Cash on Delivery.");
      return;
    }

    const selectedAddress = addresses.find(
      (address) => address._id === selectedAddressId,
    );

    if (!selectedAddress) {
      setError("Please select a valid address.");
      return;
    }

    try {
      setOrderLoading(true);

      const orderData = {
        items: checkoutItems.map((item) => ({
          product: item.id || item._id,
          quantity: Number(item.quantity || 1),
        })),

        shippingAddress: {
          name: selectedAddress.fullName,
          address: selectedAddress.address,
          city: selectedAddress.city,
          state: selectedAddress.state,
          zip: selectedAddress.zip,
          country: selectedAddress.country || "India",
          contact: selectedAddress.phone || "",
        },

        subtotal,
        discount,
        tax,
        shippingCharge: shipping,
        total: finalTotal,
        paymentMethod: "COD",
      };

      const response = await createOrder(orderData);

      if (!response.success) {
        setError(response.message || "Unable to place order.");
        return;
      }

      const order = response.order;
      localStorage.removeItem("buyNowItem");
      localStorage.removeItem("cart");
      localStorage.setItem("lastOrder", JSON.stringify(order));
      navigate("/order-success", {
        state: {
          order,
        },
      });
    } catch (error) {
      console.error("Place order error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to place your order. Please try again.",
      );
    } finally {
      setOrderLoading(false);
    }
  };

  if (checkoutItems.length === 0) {
    return (
      <div className="checkout-page">
        <HomeNavbar />

        <main className="checkout-empty">
          <h1>Your checkout is empty</h1>

          <p>
            Add a book to your cart or use Buy Now from a book details page.
          </p>

          <button type="button" onClick={() => navigate("/books")}>
            Browse Books
          </button>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <HomeNavbar />

      <main className="checkout-main">
        <div className="checkout-title">
          <h1>Checkout</h1>

          <p>Complete your order securely with Cash on Delivery.</p>
        </div>

        {error && <div className="checkout-error">{error}</div>}

        <div className="checkout-layout">
          <div className="checkout-left">
            <section className="checkout-card">
              <div className="checkout-card-header">
                <div>
                  <h2>Shipping Address</h2>

                  <p>Select where you want your order delivered.</p>
                </div>

                <button
                  type="button"
                  className="add-address-top-btn"
                  onClick={handleAddAddress}
                >
                  <FiPlus size={15} />
                  Add Address
                </button>
              </div>

              {addresses.length === 0 ? (
                <div className="no-address">
                  <p>You don't have any saved addresses yet.</p>

                  <button type="button" onClick={handleAddAddress}>
                    <FiPlus size={15} />
                    Add New Address
                  </button>
                </div>
              ) : (
                <div className="address-grid">
                  {addresses.map((address) => (
                    <div
                      key={address._id}
                      className={`address-card ${
                        selectedAddressId === address._id ? "selected" : ""
                      }`}
                      onClick={() => setSelectedAddressId(address._id)}
                    >
                      <div className="address-top">
                        <div className="address-label">{address.label}</div>

                        {address.isDefault && (
                          <span className="default-badge">Default</span>
                        )}

                        {selectedAddressId === address._id && (
                          <div className="address-check">
                            <FiCheck size={13} />
                          </div>
                        )}
                      </div>

                      <h3>{address.fullName}</h3>

                      <p>{address.address}</p>

                      <p>
                        {address.city}, {address.state} - {address.zip}
                      </p>

                      <p>{address.country}</p>

                      <p className="address-phone">{address.phone}</p>

                      <div className="address-actions">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditAddress(address);
                          }}
                        >
                          <FiEdit2 size={13} />
                          Edit
                        </button>

                        <button
                          type="button"
                          className="address-delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteAddress(address._id);
                          }}
                        >
                          <FiTrash2 size={13} />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {addresses.length > 0 && (
                <button
                  type="button"
                  className="add-address-button"
                  onClick={handleAddAddress}
                >
                  <FiPlus size={15} />
                  Add New Address
                </button>
              )}
            </section>

            <section className="checkout-card payment-card">
              <div className="checkout-card-header">
                <div>
                  <h2>Payment Method</h2>

                  <p>Choose how you want to pay.</p>
                </div>
              </div>

              <label
                className={`payment-option ${
                  paymentMethod === "COD" ? "selected" : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                />

                <div className="payment-radio">
                  <span />
                </div>

                <div className="payment-content">
                  <strong>Cash on Delivery</strong>

                  <span>Pay when you receive your order</span>
                </div>
              </label>
            </section>
          </div>

          <aside className="checkout-summary">
            <h2>Order Summary</h2>

            <div className="checkout-products">
              {checkoutItems.map((item) => (
                <div className="checkout-product" key={item.id}>
                  <img src={item.image} alt={item.title} />

                  <div className="checkout-product-info">
                    <h3>{item.title}</h3>

                    <p>{item.author}</p>

                    <span>Qty: {item.quantity || 1}</span>
                  </div>

                  <strong>
                    ₹
                    {(
                      Number(item.price || 0) * Number(item.quantity || 1)
                    ).toFixed(2)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="summary-divider" />

            <div className="summary-row">
              <span>Subtotal</span>

              <strong>₹{subtotal.toFixed(2)}</strong>
            </div>

            <div className="summary-row discount-row">
              <span>Discount</span>

              <strong>- ₹{discount.toFixed(2)}</strong>
            </div>

            <div className="summary-row">
              <span>Tax (5%)</span>

              <strong>₹{tax.toFixed(2)}</strong>
            </div>

            <div className="summary-row">
              <span>Shipping</span>

              <strong className="free-shipping">Free</strong>
            </div>

            <div className="summary-divider" />

            <div className="summary-total">
              <span>Total</span>

              <strong>₹{finalTotal.toFixed(2)}</strong>
            </div>

            <button
              type="button"
              className="place-order-button"
              onClick={handlePlaceOrder}
              disabled={orderLoading}
            >
              {orderLoading ? "Placing Order..." : "Place Order"}
            </button>

            <p className="checkout-note">
              By placing your order, you agree to our terms and conditions.
            </p>
          </aside>
        </div>
      </main>

      <Footer />

      {showAddressForm && (
        <div
          className="address-modal-overlay"
          onClick={() => setShowAddressForm(false)}
        >
          <div className="address-modal" onClick={(e) => e.stopPropagation()}>
            <div className="address-modal-header">
              <div>
                <h2>{editingAddressId ? "Edit Address" : "Add New Address"}</h2>

                <p>Enter your delivery details.</p>
              </div>

              <button type="button" onClick={() => setShowAddressForm(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleSaveAddress}>
              <div className="address-type">
                <label>Address Type</label>

                <div className="address-type-buttons">
                  {["Home", "Work", "Other"].map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={addressForm.label === type ? "active" : ""}
                      onClick={() =>
                        setAddressForm((prev) => ({
                          ...prev,
                          label: type,
                        }))
                      }
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>

                  <input
                    type="text"
                    name="fullName"
                    value={addressForm.fullName}
                    onChange={handleAddressChange}
                    placeholder="Enter full name"
                  />
                </div>

                <div className="form-group">
                  <label>Phone</label>

                  <input
                    type="tel"
                    name="phone"
                    value={addressForm.phone}
                    onChange={handleAddressChange}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Address</label>

                <textarea
                  name="address"
                  value={addressForm.address}
                  onChange={handleAddressChange}
                  placeholder="House name, street, area"
                  rows="3"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City</label>

                  <input
                    type="text"
                    name="city"
                    value={addressForm.city}
                    onChange={handleAddressChange}
                    placeholder="City"
                  />
                </div>

                <div className="form-group">
                  <label>State</label>

                  <input
                    type="text"
                    name="state"
                    value={addressForm.state}
                    onChange={handleAddressChange}
                    placeholder="State"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>PIN Code</label>

                  <input
                    type="text"
                    name="zip"
                    value={addressForm.zip}
                    onChange={handleAddressChange}
                    placeholder="PIN code"
                  />
                </div>

                <div className="form-group">
                  <label>Country</label>

                  <input
                    type="text"
                    name="country"
                    value={addressForm.country}
                    onChange={handleAddressChange}
                    placeholder="Country"
                  />
                </div>
              </div>

              <label className="default-checkbox">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={addressForm.isDefault}
                  onChange={handleAddressChange}
                />

                <span>Set as default address</span>
              </label>

              <div className="address-modal-actions">
                <button
                  type="button"
                  className="cancel-address-button"
                  onClick={() => setShowAddressForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="save-address-button">
                  {editingAddressId ? "Update Address" : "Save Address"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
