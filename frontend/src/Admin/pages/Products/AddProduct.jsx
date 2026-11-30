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
        const response = await getCategories({
          page: 1,
          limit: 1000,
        });

        if (response.success) {
          setCategories(response.categories || []);
        }
      } catch (error) {
        console.error("Failed to load categories:", error);
      }
    };

    fetchCategories();
  }, []);

  const [cropImage, setCropImage] = useState(null);
  const [croppedImages, setCroppedImages] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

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

    if (!file) {
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError("Image size must be less than 20MB.");
      return;
    }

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
      console.error("Crop image error:", error);

      setError("Failed to crop image.");

      URL.revokeObjectURL(cropImage.url);

      setCropImage(null);
    }
  };

  const handleCropCancel = () => {
    if (cropImage?.url) {
      URL.revokeObjectURL(cropImage.url);
    }

    setCropImage(null);
  };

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
  const handleSubmit = async (e) => {
    e.preventDefault();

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

    if (croppedImages.length < 3) {
      errors.images = "Please add at least 3 product images";
    }
    if (!formData.publisher.trim()) {
      errors.publisher = "Publisher name is required";
    }

    if (!formData.language.trim()) {
      errors.language = "Language is required";
    }

    if (!formData.pages || Number(formData.pages) <= 0) {
      errors.pages = "Please enter a valid number of pages";
    }

    if (!formData.publicationDate) {
      errors.publicationDate = "Publication date is required";
    }

    if (!formData.edition.trim()) {
      errors.edition = "Edition is required";
    }
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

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
  return (
    <div className="admin-layout">
      <Sidebar />

      <div className="admin-main">
        <AdminNavbar />

        <div className="product-page">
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

          {error && <div className="product-error">{error}</div>}

          <form className="product-form" onSubmit={handleSubmit}>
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
              {fieldErrors.title && (
                <small className="field-error">{fieldErrors.title}</small>
              )}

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
                  {fieldErrors.author && (
                    <small className="field-error">{fieldErrors.author}</small>
                  )}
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
              >
                {fieldErrors.category && (
                  <small className="field-error">{fieldErrors.category}</small>
                )}
                <option value="">Select Category</option>

                {categories.map((category) => (
                  <option key={category._id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </section>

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
              {fieldErrors.description && (
                <small className="field-error">{fieldErrors.description}</small>
              )}
            </section>

            <section className="product-card">
              <h2>Media</h2>
              {croppedImages.length > 0 && (
                <div className="cropped-images">
                  {croppedImages.map((image, index) => (
                    <div className="cropped-image-item" key={index}>
                      <img
                        src={image.previewUrl}
                        alt={`Product ${index + 1}`}
                      />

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
              <p className="image-count">
                {croppedImages.length} images added ( minimum 3 )
              </p>{" "}
              {fieldErrors.images && (
                <small className="field-error">{fieldErrors.images}</small>
              )}
            </section>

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
            <section className="product-card">
              <h2>Additional Details</h2>

              <label>Publisher</label>

              <input
                name="publisher"
                value={formData.publisher}
                onChange={handleChange}
                placeholder="Publisher Name"
              />

              {fieldErrors.publisher && (
                <small className="field-error">{fieldErrors.publisher}</small>
              )}

              <div className="two-columns">
                <div>
                  <label>Language</label>

                  <input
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
                name="edition"
                value={formData.edition}
                onChange={handleChange}
                placeholder="Hardcover"
              />

              {fieldErrors.edition && (
                <small className="field-error">{fieldErrors.edition}</small>
              )}
            </section>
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
