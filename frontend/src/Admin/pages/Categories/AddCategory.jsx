import { useState } from "react";
import { useNavigate } from "react-router-dom";

import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import Sidebar from "../../components/Sidebar/Sidebar";

import { createCategory } from "../../services/categoryService";

import "./CategoryForm.css";

const AddCategory = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    icon: "book",
    isActive: true,
  });

  const [categoryImage, setCategoryImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");
  const [heroImage, setHeroImage] = useState(null);
  const [heroPreviewImage, setHeroPreviewImage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      setCategoryImage(null);
      setPreviewImage("");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, JPEG, PNG and WEBP images are allowed");
      e.target.value = "";
      return;
    }

    setError("");
    setFieldErrors((previous) => ({
      ...previous,
      categoryImage: "",
    }));
    setCategoryImage(file);

    const imageUrl = URL.createObjectURL(file);
    setPreviewImage(imageUrl);
  };

  const handleHeroImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      setHeroImage(null);
      setHeroPreviewImage("");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, JPEG, PNG and WEBP images are allowed");
      e.target.value = "";
      return;
    }

    setError("");
    setFieldErrors((previous) => ({
      ...previous,
      heroImage: "",
    }));
    setHeroImage(file);

    const imageUrl = URL.createObjectURL(file);
    setHeroPreviewImage(imageUrl);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Category name is required";
    }

    if (!formData.description.trim()) {
      errors.description = "Description is required";
    }

    if (!categoryImage) {
      errors.categoryImage = "Category image is required";
    }

    if (!heroImage) {
      errors.heroImage = "Category hero image is required";
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = new FormData();

      data.append("name", formData.name.trim());
      data.append("description", formData.description.trim());
      data.append("icon", formData.icon);
      data.append("isActive", formData.isActive);

      data.append("categoryImage", categoryImage);
      data.append("heroImage", heroImage);

      await createCategory(data);

      navigate("/admin/categories", {
        replace: true,
      });
    } catch (error) {
      console.error("Create Category Error:", error);
      setError(error.response?.data?.message || "Failed to create category");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="admin-layout">
      <AdminNavbar />

      <div className="admin-content-wrapper">
        <Sidebar />

        <main className="category-form-content">
          <div className="category-form-header">
            <div>
              <h1>Add Category</h1>

              <p>Create a new product category.</p>
            </div>
          </div>

          <form className="category-form-card" onSubmit={handleSubmit}>
            {error && <div className="category-form-error">{error}</div>}

            <div className="form-group">
              <label>Category Name</label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter category name"
              />
              {fieldErrors.name && (
                <small className="field-error">{fieldErrors.name}</small>
              )}
            </div>

            <div className="form-group">
              <label>Description</label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter category description"
                rows="5"
              />
              {fieldErrors.description && (
                <small className="field-error">{fieldErrors.description}</small>
              )}
            </div>

            {/* CATEGORY STRIP IMAGE */}
            <div className="form-group">
              <label>Category Image</label>

              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleImageChange}
              />
              {fieldErrors.categoryImage && (
                <small className="field-error">
                  {fieldErrors.categoryImage}
                </small>
              )}
              {previewImage && (
                <div className="category-image-preview">
                  <img src={previewImage} alt="Category preview" />
                </div>
              )}
            </div>

            {/* CATEGORY HERO IMAGE */}
            <div className="form-group">
              <label>Category Hero Image</label>

              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleHeroImageChange}
              />
              {fieldErrors.heroImage && (
                <small className="field-error">{fieldErrors.heroImage}</small>
              )}
              {heroPreviewImage && (
                <div className="category-image-preview">
                  <img src={heroPreviewImage} alt="Category hero preview" />
                </div>
              )}
            </div>

            <div className="category-toggle">
              <label>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                />

                <span>Active Category</span>
              </label>
            </div>

            <div className="category-form-actions">
              <button
                type="button"
                className="cancel-category-btn"
                onClick={() => navigate("/admin/categories")}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-category-btn"
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Category"}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default AddCategory;
