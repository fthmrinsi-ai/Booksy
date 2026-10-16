import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCategories } from "../../services/categoryService";
import Sidebar from "../../components/Sidebar/Sidebar";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import ImageCropper from "../../components/ImageCropper/ImageCropper";

import { getCroppedImg } from "../../utils/cropImage";
import { createProduct } from "../../services/productService";

import "./ProductForm.css";

const AddProduct = () => {
  const navigate = useNavigate();

  // =========================
  // FORM DATA
  // =========================

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "",
    description: "",
    price: "",
    discount: "0",
    stockQuantity: "",
    publisher: "",
    language: "English",
    pages: "",
    publicationDate: "",
    edition: "",
  });
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getCategories();

        if (response.success) {
          setCategories(response.categories);
        }
      } catch (error) {
        console.error("Failed to load categories:", error);
      }
    };

    fetchCategories();
  }, []);
  // =========================
  // IMAGES
  // =========================

  const [cropImage, setCropImage] = useState(null);

  const [croppedImages, setCroppedImages] = useState([]);

  // =========================
  // STATUS
  // =========================

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // =========================
  // INPUT CHANGE
  // =========================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // =========================
  // SELECT ONE IMAGE
  // =========================

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    // Allow selecting the same file again later
    e.target.value = "";

    if (!file) {
      return;
    }

    // Maximum 20 MB
    if (file.size > 20 * 1024 * 1024) {
      setError("Image size must be less than 20MB.");
      return;
    }

    // Maximum 10 images
    if (croppedImages.length >= 10) {
      setError("Maximum 10 images are allowed.");
      return;
    }

    setError("");

    const imageUrl = URL.createObjectURL(file);

    setCropImage({
      url: imageUrl,
    });
  };

  // =========================
  // AFTER CROPPING IMAGE
  // =========================

  const handleCropComplete = async (croppedAreaPixels) => {
    if (!croppedAreaPixels || !cropImage) {
      return;
    }

    try {
      const file = await getCroppedImg(cropImage.url, croppedAreaPixels);

      const previewUrl = URL.createObjectURL(file);

      // ADD the new image
      // Do NOT replace previous images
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
      console.error("Crop image error:", error);

      setError("Failed to crop image.");

      URL.revokeObjectURL(cropImage.url);

      setCropImage(null);
    }
  };

  // =========================
  // CANCEL CROPPING
  // =========================

  const handleCropCancel = () => {
    if (cropImage?.url) {
      URL.revokeObjectURL(cropImage.url);
    }

    setCropImage(null);
  };

  // =========================
  // REMOVE CROPPED IMAGE
  // =========================

  const handleRemoveImage = (index) => {
    setCroppedImages((previous) => {
      const imageToRemove = previous[index];

      if (imageToRemove?.previewUrl) {
        URL.revokeObjectURL(imageToRemove.previewUrl);
      }

      return previous.filter((_, imageIndex) => imageIndex !== index);
    });

    setError("");
  };

  // =========================
  // SUBMIT
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    // Minimum 3 images
    if (croppedImages.length < 3) {
      setError("Please add at least 3 images.");
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      // Add normal form fields
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      // Add cropped images
      croppedImages.forEach((image) => {
        data.append("images", image.file);
      });

      await createProduct(data);

      navigate("/admin/products", {
        replace: true,
      });
    } catch (error) {
      console.error("Create product error:", error);

      setError(error.response?.data?.message || "Failed to add product");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // PAGE
  // =========================

  return (
    <div className="admin-layout">
      <Sidebar />

      <div className="admin-main">
        <AdminNavbar />

        <div className="product-page">
          {/* HEADER */}

          <div className="product-page-header">
            <div>
              <h1>Add New Product</h1>

              <p>Fill in the details below to add a new book to the catalog.</p>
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

          <form className="product-form" onSubmit={handleSubmit}>
            {/* =========================
                BASIC INFO
            ========================= */}

            <section className="product-card">
              <h2>Basic Info</h2>

              <label>Book Name</label>

              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. The Silent Spring"
                required
              />

              <div className="two-columns">
                <div>
                  <label>Author</label>

                  <input
                    name="author"
                    value={formData.author}
                    onChange={handleChange}
                    placeholder="e.g. Rachel Carson"
                    required
                  />
                </div>

                <div>
                  <label>ISBN</label>

                  <input
                    name="isbn"
                    value={formData.isbn}
                    onChange={handleChange}
                    placeholder="978-X-XXXX-XXXX-X"
                    required
                  />
                </div>
              </div>

              <label>Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="">Select Category</option>

                {categories.map((category) => (
                  <option key={category._id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </section>

            {/* =========================
                DESCRIPTION
            ========================= */}

            <section className="product-card">
              <h2>Description</h2>

              <label>Book Summary</label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Write a brief description of the book..."
                rows="7"
                required
              />
            </section>

            {/* =========================
                MEDIA
            ========================= */}

            <section className="product-card">
              <h2>Media</h2>

              {/* CROPPED IMAGE PREVIEWS */}

              {croppedImages.length > 0 && (
                <div className="cropped-images">
                  {croppedImages.map((image, index) => (
                    <div className="cropped-image-item" key={index}>
                      <img
                        src={image.previewUrl}
                        alt={`Product ${index + 1}`}
                      />

                      {/* HOVER OVERLAY */}

                      <div className="image-remove-overlay">
                        <button
                          type="button"
                          className="remove-image-button"
                          onClick={() => handleRemoveImage(index)}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* UPLOAD ONE IMAGE */}

              {croppedImages.length < 10 && (
                <label className="upload-box">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={handleImageSelect}
                  />

                  <span>Click to upload cover</span>

                  <small>
                    Select one image at a time • PNG, JPG up to 20MB
                  </small>
                </label>
              )}

              {/* IMAGE COUNT */}

              <p className="image-count">
                {croppedImages.length} images added ( minimum 3 )
              </p>
            </section>

            {/* =========================
                PRICING
            ========================= */}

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

            {/* =========================
                ADDITIONAL DETAILS
            ========================= */}

            <section className="product-card">
              <h2>Additional Details</h2>

              <label>Publisher</label>

              <input
                name="publisher"
                value={formData.publisher}
                onChange={handleChange}
                placeholder="Publisher Name"
              />

              <div className="two-columns">
                <div>
                  <label>Language</label>

                  <input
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
                name="edition"
                value={formData.edition}
                onChange={handleChange}
                placeholder="Hardcover"
              />
            </section>

            {/* =========================
                BUTTONS
            ========================= */}

            <div className="product-submit-row">
              <button
                type="button"
                onClick={() => navigate("/admin/products")}
                className="cancel-button"
              >
                Cancel
              </button>

              <button type="submit" className="save-button" disabled={loading}>
                {loading ? "Saving..." : "Save Product"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* =========================
          IMAGE CROPPER
      ========================= */}

      {cropImage && (
        <ImageCropper
          image={cropImage.url}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}
    </div>
  );
};

export default AddProduct;
