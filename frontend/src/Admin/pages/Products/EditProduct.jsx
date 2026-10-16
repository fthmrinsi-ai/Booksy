import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import Sidebar from "../../components/Sidebar/Sidebar";

import ImageCropper from "../../components/ImageCropper/ImageCropper";
import { getCroppedImg } from "../../utils/cropImage";

import { getProduct, updateProduct } from "../../services/productService";

import "./ProductForm.css";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Product fields
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "",
    description: "",
    price: "",
    discount: "",
    stockQuantity: "",
    publisher: "",
    language: "English",
    pages: "",
    publicationDate: "",
    edition: "",
  });

  // Existing images from database
  const [existingImages, setExistingImages] = useState([]);

  // Newly cropped images
  const [croppedImages, setCroppedImages] = useState([]);

  // Current image being cropped
  const [cropImage, setCropImage] = useState(null);

  // ========================================
  // LOAD PRODUCT
  // ========================================

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getProduct(id);

        const product = response.product;

        if (!product) {
          setError("Product not found");
          return;
        }

        setFormData({
          title: product.title || "",
          author: product.author || "",
          isbn: product.isbn || "",
          category: product.category || "",
          description: product.description || "",
          price: product.price ?? "",
          discount: product.discount ?? "",
          stockQuantity: product.stockQuantity ?? "",
          publisher: product.publisher || "",
          language: product.language || "English",
          pages: product.pages ?? "",
          publicationDate: product.publicationDate
            ? product.publicationDate.split("T")[0]
            : "",
          edition: product.edition || "",
        });

        setExistingImages(product.images || []);
      } catch (error) {
        console.error("Load Product Error:", error);

        setError(error.response?.data?.message || "Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  // ========================================
  // INPUT CHANGE
  // ========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ========================================
  // SELECT NEW IMAGE
  // ========================================

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    // Allows selecting the same file again
    e.target.value = "";

    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      setError("Image size must be less than 20MB.");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, JPEG, PNG and WEBP images are allowed.");
      return;
    }

    const imageUrl = URL.createObjectURL(file);

    setError("");

    setCropImage({
      url: imageUrl,
    });
  };

  // ========================================
  // CROP COMPLETE
  // ========================================

  const handleCropComplete = async (croppedAreaPixels) => {
    if (!croppedAreaPixels || !cropImage) {
      return;
    }

    try {
      const file = await getCroppedImg(cropImage.url, croppedAreaPixels);

      const previewUrl = URL.createObjectURL(file);

      setCroppedImages((previous) => [
        ...previous,
        {
          file,
          previewUrl,
        },
      ]);

      URL.revokeObjectURL(cropImage.url);

      setCropImage(null);
    } catch (error) {
      console.error("Crop Image Error:", error);

      setError("Failed to crop image.");
    }
  };

  // ========================================
  // CANCEL CROP
  // ========================================

  const handleCancelCrop = () => {
    if (cropImage?.url) {
      URL.revokeObjectURL(cropImage.url);
    }

    setCropImage(null);
  };

  // ========================================
  // REMOVE EXISTING IMAGE
  // ========================================

  const handleRemoveExistingImage = (index) => {
    setExistingImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );

    setError("");
  };

  // ========================================
  // REMOVE NEW IMAGE
  // ========================================

  const handleRemoveCroppedImage = (index) => {
    setCroppedImages((previous) => {
      const imageToRemove = previous[index];

      if (imageToRemove?.previewUrl) {
        URL.revokeObjectURL(imageToRemove.previewUrl);
      }

      return previous.filter((_, imageIndex) => imageIndex !== index);
    });

    setError("");
  };

  // ========================================
  // TOTAL IMAGE COUNT
  // ========================================

  const totalImages = existingImages.length + croppedImages.length;

  // ========================================
  // SAVE PRODUCT
  // ========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccessMessage("");

    // Minimum 3 images
    if (totalImages < 3) {
      setError("A minimum of 3 images are required.");

      return;
    }

    try {
      setSaving(true);

      const data = new FormData();

      // Product fields
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      // Remaining existing images
      data.append("existingImages", JSON.stringify(existingImages));

      // New cropped images
      croppedImages.forEach((image) => {
        data.append("images", image.file);
      });

      const response = await updateProduct(id, data);

      setSuccessMessage(response.message || "Product updated successfully.");

      // Navigate after successful update
      setTimeout(() => {
        navigate("/admin/products", {
          replace: true,
        });
      }, 700);
    } catch (error) {
      console.error("Update Product Error:", error);

      setError(error.response?.data?.message || "Failed to update product");
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="admin-layout">
        <AdminNavbar />

        <div className="admin-content-wrapper">
          <Sidebar />

          <main className="edit-product-content">
            <div className="edit-product-message">Loading product...</div>
          </main>
        </div>
      </div>
    );
  }
  return (
    <div className="admin-layout">
      <Sidebar />

      <div className="admin-main">
        <AdminNavbar />

        <div className="product-page">
          {/* HEADER */}
          <div className="product-page-header">
            <div>
              <h1>Edit Product</h1>
              <p>Update book information and images.</p>
            </div>

            <button
              type="button"
              className="back-button"
              onClick={() => navigate("/admin/products")}
            >
              ←
            </button>
          </div>

          {/* ERROR */}
          {error && <div className="product-error">{error}</div>}

          {/* SUCCESS */}
          {successMessage && (
            <div
              className="product-error"
              style={{
                background: "#effaf2",
                borderColor: "#b7dfc0",
                color: "#205b2c",
              }}
            >
              {successMessage}
            </div>
          )}

          <form className="product-form" onSubmit={handleSubmit}>
            {/* BASIC INFO */}
            <section className="product-card">
              <h2>Basic Info</h2>

              <label>Book Name</label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />

              <div className="two-columns">
                <div>
                  <label>Author</label>

                  <input
                    type="text"
                    name="author"
                    value={formData.author}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>ISBN</label>

                  <input
                    type="text"
                    name="isbn"
                    value={formData.isbn}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <label>Category</label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select a category</option>
                <option value="Fiction">Fiction</option>
                <option value="Children">Children</option>
                <option value="Horror">Horror</option>
                <option value="Poetry">Poetry</option>
              </select>
            </section>

            {/* DESCRIPTION */}
            <section className="product-card">
              <h2>Description</h2>

              <label>Book Summary</label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="7"
                required
              />
            </section>

            {/* MEDIA */}
            <section className="product-card">
              <h2>Media</h2>

              {/* EXISTING IMAGES */}

              {existingImages.length > 0 && (
                <div className="existing-images">
                  {existingImages.map((image, index) => (
                    <div
                      className="existing-image-item"
                      key={`${image}-${index}`}
                    >
                      <img
                        src={`http://localhost:5000${image}`}
                        alt={`Product ${index + 1}`}
                      />

                      <div className="image-remove-overlay">
                        <button
                          type="button"
                          className="remove-image-button"
                          onClick={() => handleRemoveExistingImage(index)}
                          title="Remove image"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* NEW CROPPED IMAGES */}

              {croppedImages.length > 0 && (
                <div className="cropped-images">
                  {croppedImages.map((image, index) => (
                    <div className="cropped-image-item" key={image.previewUrl}>
                      <img
                        src={image.previewUrl}
                        alt={`New image ${index + 1}`}
                      />

                      <div className="image-remove-overlay">
                        <button
                          type="button"
                          className="remove-image-button"
                          onClick={() => handleRemoveCroppedImage(index)}
                          title="Remove image"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* UPLOAD */}

              <label className="upload-box">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handleImageSelect}
                />

                <span>Click to upload cover</span>

                <small>Select one image at a time • PNG, JPG up to 20MB</small>
              </label>

              {/* IMAGE COUNT */}

              <p className="image-count">
                {totalImages} images added ( minimum 3 )
              </p>
            </section>

            {/* PRICING */}
            <section className="product-card">
              <h2>Pricing & Inventory</h2>

              <label>Base Price (₹)</label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min="0"
                required
              />

              <label>Discount (%)</label>

              <input
                type="number"
                name="discount"
                value={formData.discount}
                onChange={handleChange}
                min="0"
                max="100"
              />

              <label>Stock Quantity</label>

              <input
                type="number"
                name="stockQuantity"
                value={formData.stockQuantity}
                onChange={handleChange}
                min="0"
                required
              />
            </section>

            {/* ADDITIONAL DETAILS */}
            <section className="product-card">
              <h2>Additional Details</h2>

              <label>Publisher</label>

              <input
                type="text"
                name="publisher"
                value={formData.publisher}
                onChange={handleChange}
              />

              <div className="two-columns">
                <div>
                  <label>Language</label>

                  <input
                    type="text"
                    name="language"
                    value={formData.language}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label>Pages</label>

                  <input
                    type="number"
                    name="pages"
                    value={formData.pages}
                    onChange={handleChange}
                    min="0"
                  />
                </div>
              </div>

              <label>Publication Date</label>

              <input
                type="date"
                name="publicationDate"
                value={formData.publicationDate}
                onChange={handleChange}
              />

              <label>Edition</label>

              <input
                type="text"
                name="edition"
                value={formData.edition}
                onChange={handleChange}
              />
            </section>

            {/* BUTTONS */}
            <div className="product-submit-row">
              <button
                type="button"
                className="cancel-button"
                onClick={() => navigate("/admin/products")}
              >
                Cancel
              </button>

              <button type="submit" className="save-button" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* IMAGE CROPPER */}

      {cropImage && (
        <ImageCropper
          image={cropImage.url}
          onCropComplete={handleCropComplete}
          onCancel={handleCancelCrop}
        />
      )}
    </div>
  );
};

export default EditProduct;
