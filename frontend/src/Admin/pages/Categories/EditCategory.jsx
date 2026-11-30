import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import { getCategory, updateCategory } from "../../services/categoryService";
import "./CategoryForm.css";
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");
const EditCategory = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isActive: true,
  });

  const [categoryImage, setCategoryImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");
  const [heroImage, setHeroImage] = useState(null);
  const [heroPreviewImage, setHeroPreviewImage] = useState("");
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  useEffect(() => {
    const loadCategory = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getCategory(id);
        const category = response.category;

        setFormData({
          name: category.name || "",
          description: category.description || "",
          isActive: category.isActive ?? true,
        });

        setProductCount(category.productCount || 0);

        if (category.coverImage) {
          setPreviewImage(category.coverImage);
        } else {
          setPreviewImage("");
        }

        if (category.heroImage) {
          setHeroPreviewImage(category.heroImage);
        } else {
          setHeroPreviewImage("");
        }
      } catch (error) {
        console.error("Load Category Error:", error);

        setError(error.response?.data?.message || "Failed to load category");
      } finally {
        setLoading(false);
      }
    };

    loadCategory();
  }, [id]);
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

    if (!categoryImage && !previewImage) {
      errors.categoryImage = "Category image is required";
    }

    if (!heroImage && !heroPreviewImage) {
      errors.heroImage = "Category hero image is required";
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      const data = new FormData();

      data.append("name", formData.name.trim());
      data.append("description", formData.description.trim());
      data.append("isActive", formData.isActive);

      if (categoryImage) {
        data.append("categoryImage", categoryImage);
      }

      if (heroImage) {
        data.append("heroImage", heroImage);
      }

      await updateCategory(id, data);

      navigate("/admin/categories", {
        replace: true,
      });
    } catch (error) {
      console.error("Update Category Error:", error);
      setError(error.response?.data?.message || "Failed to update category");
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

          <main className="category-form-content">
            <div className="category-loading">Loading category...</div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <AdminNavbar />

      <div className="admin-content-wrapper">
        <Sidebar />

        <main className="category-form-content">
          <div className="category-form-header">
            <div>
              <h1>Edit Category</h1>

              <p>Update your product category.</p>
            </div>
          </div>

          <form className="category-form-card" onSubmit={handleSubmit}>
            {error && <div className="category-form-error">{error}</div>}

            {/* CATEGORY NAME */}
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

            {/* DESCRIPTION */}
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
                  <img
                    src={
                      previewImage.startsWith("blob:") ||
                      previewImage.startsWith("http")
                        ? previewImage
                        : `${API_BASE_URL}${previewImage}`
                    }
                    alt="Category preview"
                  />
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

            {/* PRODUCT COUNT */}
            <div className="category-info">
              <span>Products in this category</span>

              <strong>{productCount}</strong>
            </div>

            {/* ACTIVE */}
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

            {/* BUTTONS */}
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
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default EditCategory;
