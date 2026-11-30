import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import ImageCropper from "../../components/ImageCropper/ImageCropper";
import { getCroppedImg } from "../../utils/cropImage";
import { getProduct, updateProduct } from "../../services/productService";
import { getCategories } from "../../services/categoryService";
import "./ProductForm.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [categories, setCategories] = useState([]);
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

  const [existingImages, setExistingImages] = useState([]);
  const [croppedImages, setCroppedImages] = useState([]);
  const [cropImage, setCropImage] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getProduct(id);
        const categoryResponse = await getCategories({
          page: 1,
          limit: 100,
        });

        setCategories(categoryResponse.categories || []);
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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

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

  const handleCancelCrop = () => {
    if (cropImage?.url) {
      URL.revokeObjectURL(cropImage.url);
    }

    setCropImage(null);
  };

  const handleRemoveExistingImage = (index) => {
    setExistingImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );

    setError("");
  };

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

  const totalImages = existingImages.length + croppedImages.length;
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccessMessage("");

    const errors = {};

    if (!formData.title.trim()) {
      errors.title = "Book name is required";
    }

    if (!formData.author.trim()) {
      errors.author = "Author name is required";
    }

    if (!formData.isbn.trim()) {
      errors.isbn = "ISBN is required";
    }

    if (!formData.category) {
      errors.category = "Please select a category";
    }

    if (!formData.description.trim()) {
      errors.description = "Book description is required";
    }

    if (formData.price === "" || Number(formData.price) <= 0) {
      errors.price = "Please enter a valid price";
    }

    if (
      formData.discount === "" ||
      Number(formData.discount) < 0 ||
      Number(formData.discount) > 100
    ) {
      errors.discount = "Discount must be between 0 and 100";
    }

    if (
      formData.stockQuantity === "" ||
      !Number.isInteger(Number(formData.stockQuantity)) ||
      Number(formData.stockQuantity) < 0
    ) {
      errors.stockQuantity = "Please enter a valid stock quantity";
    }

    if (!formData.publisher.trim()) {
      errors.publisher = "Publisher name is required";
    }

    if (!formData.language.trim()) {
      errors.language = "Language is required";
    }

    if (
      formData.pages === "" ||
      !Number.isInteger(Number(formData.pages)) ||
      Number(formData.pages) <= 0
    ) {
      errors.pages = "Please enter a valid number of pages";
    }

    if (!formData.publicationDate) {
      errors.publicationDate = "Publication date is required";
    }

    if (!formData.edition.trim()) {
      errors.edition = "Edition is required";
    }

    if (totalImages < 3) {
      errors.images = "A minimum of 3 images are required";
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      setSaving(true);

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      data.append("existingImages", JSON.stringify(existingImages));

      croppedImages.forEach((image) => {
        data.append("images", image.file);
      });

      const response = await updateProduct(id, data);

      setSuccessMessage(response.message || "Product updated successfully.");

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

          {error && <div className="product-error">{error}</div>}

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
              {fieldErrors.title && (
                <small className="field-error">{fieldErrors.title}</small>
              )}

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
                  {fieldErrors.author && (
                    <small className="field-error">{fieldErrors.author}</small>
                  )}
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
                  {fieldErrors.isbn && (
                    <small className="field-error">{fieldErrors.isbn}</small>
                  )}
                </div>
              </div>

              <label>Category</label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                {fieldErrors.category && (
                  <small className="field-error">{fieldErrors.category}</small>
                )}
                <option value="">Select a category</option>

                {categories.map((category) => (
                  <option key={category._id} value={category.name}>
                    {category.name}
                  </option>
                ))}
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
              {fieldErrors.description && (
                <small className="field-error">{fieldErrors.description}</small>
              )}
            </section>

            {/* MEDIA */}
            <section className="product-card">
              <h2>Media</h2>

              {existingImages.length > 0 && (
                <div className="existing-images">
                  {existingImages.map((image, index) => (
                    <div
                      className="existing-image-item"
                      key={`${image}-${index}`}
                    >
                      <img
                        src={
                          image.startsWith("http")
                            ? image
                            : `${API_BASE_URL}${image}`
                        }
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

              {croppedImages.length > 0 && (
                <div className="cropped-images">
                  {croppedImages.map((image, index) => (
                    <div className="cropped-image-item" key={image.previewUrl}>
                      <img
                        src={
                          image.startsWith("http")
                            ? image
                            : `${API_BASE_URL}${image}`
                        }
                        alt={`Product ${index + 1}`}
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
              {fieldErrors.images && (
                <small className="field-error">{fieldErrors.images}</small>
              )}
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
              {fieldErrors.price && (
                <small className="field-error">{fieldErrors.price}</small>
              )}

              <label>Discount (%)</label>

              <input
                type="number"
                name="discount"
                value={formData.discount}
                onChange={handleChange}
                min="0"
                max="100"
              />
              {fieldErrors.discount && (
                <small className="field-error">{fieldErrors.discount}</small>
              )}

              <label>Stock Quantity</label>

              <input
                type="number"
                name="stockQuantity"
                value={formData.stockQuantity}
                onChange={handleChange}
                min="0"
                required
              />
              {fieldErrors.stockQuantity && (
                <small className="field-error">
                  {fieldErrors.stockQuantity}
                </small>
              )}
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
              {fieldErrors.publisher && (
                <small className="field-error">{fieldErrors.publisher}</small>
              )}

              <div className="two-columns">
                <div>
                  <label>Language</label>

                  <input
                    type="text"
                    name="language"
                    value={formData.language}
                    onChange={handleChange}
                  />
                  {fieldErrors.language && (
                    <small className="field-error">
                      {fieldErrors.language}
                    </small>
                  )}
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
                  {fieldErrors.pages && (
                    <small className="field-error">{fieldErrors.pages}</small>
                  )}
                </div>
              </div>

              <label>Publication Date</label>

              <input
                type="date"
                name="publicationDate"
                value={formData.publicationDate}
                onChange={handleChange}
              />
              {fieldErrors.publicationDate && (
                <small className="field-error">
                  {fieldErrors.publicationDate}
                </small>
              )}

              <label>Edition</label>

              <input
                type="text"
                name="edition"
                value={formData.edition}
                onChange={handleChange}
              />
              {fieldErrors.edition && (
                <small className="field-error">{fieldErrors.edition}</small>
              )}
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
