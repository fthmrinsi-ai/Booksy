import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../../components/Sidebar/Sidebar";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";

import { getProduct } from "../../services/productService";

import "./ProductDetails.css";

const ProductDetails = () => {
  const { id } = useParams();

  const navigate = useNavigate();

  const [product, setProduct] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const response = await getProduct(id);

        setProduct(response.product);
      } catch (error) {
        setError(error.response?.data?.message || "Product not found");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="admin-layout">
        <Sidebar />

        <div className="admin-main">
          <AdminNavbar />

          <div className="product-loading">Loading...</div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="admin-layout">
        <Sidebar />

        <div className="admin-main">
          <AdminNavbar />

          <div className="product-loading">{error || "Product not found"}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <Sidebar />

      <div className="admin-main">
        <AdminNavbar />

        <div className="product-details-page">
          <button
            className="back-products"
            onClick={() => navigate("/admin/products")}
          >
            ← Back to Products
          </button>

          <div className="product-details-header">
            <div>
              <h1>Product Details</h1>
            </div>

            <div>
              <button
                className="edit-product-button"
                onClick={() => navigate(`/admin/products/${product._id}/edit`)}
              >
                Edit Product
              </button>
            </div>
          </div>

          <div className="details-main">
            {/* IMAGE */}

            <div className="details-image-card">
              <img
                src={
                  product.images?.[0]
                    ? `http://localhost:5000${product.images[0]}`
                    : ""
                }
                alt={product.title}
              />
            </div>

            {/* INFORMATION */}

            <div className="details-info-card">
              <div className="details-tags">
                <span>{product.category}</span>

                <span>{product.edition || "Classic"}</span>
              </div>

              <h2>{product.title}</h2>

              <p className="details-author">by {product.author}</p>

              <div className="details-price">₹{product.price}</div>

              <hr />

              <h4>Synopsis</h4>

              <p className="details-description">{product.description}</p>
            </div>
          </div>

          <div className="details-bottom-grid">
            {/* INVENTORY */}

            <div className="details-box">
              <h3>Inventory Status</h3>

              <div className="inventory-number">
                <span>
                  ● {product.stockQuantity > 0 ? "In Stock" : "Out of Stock"}
                </span>

                <strong>{product.stockQuantity}</strong>
              </div>

              <div className="inventory-info">Stock Quantity</div>
            </div>

            {/* PUBLISHING */}

            <div className="details-box">
              <h3>Publishing Details</h3>

              <div className="detail-line">
                <span>Publisher</span>
                <strong>{product.publisher || "Not added"}</strong>
              </div>

              <div className="detail-line">
                <span>Publication Date</span>
                <strong>
                  {product.publicationDate
                    ? new Date(product.publicationDate).toLocaleDateString()
                    : "Not added"}
                </strong>
              </div>

              <div className="detail-line">
                <span>Edition</span>
                <strong>{product.edition || "Not added"}</strong>
              </div>
            </div>

            {/* SPECIFICATIONS */}

            <div className="details-box">
              <h3>Specifications</h3>

              <div className="detail-line">
                <span>ISBN-13</span>
                <strong>{product.isbn}</strong>
              </div>

              <div className="detail-line">
                <span>Language</span>
                <strong>{product.language}</strong>
              </div>

              <div className="detail-line">
                <span>Pages</span>
                <strong>{product.pages}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
