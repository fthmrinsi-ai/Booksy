import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

import "./CategoryStrip.css";

const CategoryStrip = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/user/categories");

        setCategories(response.data.categories || []);
      } catch (error) {
        console.error("Failed to load categories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading || categories.length === 0) {
    return null;
  }

  return (
    <section className="category-strip">
      <div className="category-strip-container">
        {categories.map((category) => (
          <button
            key={category._id}
            className="category-item"
            onClick={() =>
              navigate(`/books?category=${encodeURIComponent(category.name)}`)
            }
          >
            <div className="category-image">
              {category.coverImage ? (
                <img
                  src={`http://localhost:5000${category.coverImage}`}
                  alt={category.name}
                />
              ) : (
                <div className="category-placeholder">📚</div>
              )}
            </div>

            <span>{category.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default CategoryStrip;
