import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import api from "../../services/api";
import "./CategoryStrip.css";

const CategoryStrip = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const scrollRef = useRef(null);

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

  // Scroll one category at a time
  const scrollCategories = (direction) => {
    const viewport = scrollRef.current;

    if (!viewport) return;

    const firstCard = viewport.querySelector(".category-card");

    if (!firstCard) return;

    const cardWidth = firstCard.getBoundingClientRect().width;
    const container = viewport.querySelector(".category-strip-container");
    const gap = parseFloat(getComputedStyle(container).columnGap) || 12;

    viewport.scrollBy({
      left: direction * (cardWidth + gap),
      behavior: "smooth",
    });
  };

  const handleCategoryClick = (categoryName) => {
    navigate(`/books?category=${encodeURIComponent(categoryName)}`);
  };

  if (loading || categories.length === 0) {
    return null;
  }

  return (
    <section className="category-strip">
      <div className="category-strip-inner">
        {/* Previous button */}
        <button
          type="button"
          className="category-arrow"
          onClick={() => scrollCategories(-1)}
          aria-label="Previous categories"
        >
          <ChevronLeft size={23} />
        </button>

        {/* Category carousel */}
        <div className="category-strip-viewport" ref={scrollRef}>
          <div className="category-strip-container">
            {categories.map((category) => (
              <button
                key={category._id}
                type="button"
                className="category-card"
                onClick={() => handleCategoryClick(category.name)}
                title={category.name}
              >
                <div className="category-card-image">
                  {category.coverImage ? (
                    <img
                      src={
                        category.coverImage?.startsWith("http")
                          ? category.coverImage
                          : `${import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000"}${category.coverImage}`
                      }
                      alt={category.name}
                      loading="lazy"
                    />
                  ) : (
                    <div className="category-card-placeholder">📚</div>
                  )}
                </div>

                <span className="category-card-name">{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Next button */}
        <button
          type="button"
          className="category-arrow"
          onClick={() => scrollCategories(1)}
          aria-label="Next categories"
        >
          <ChevronRight size={23} />
        </button>
      </div>
    </section>
  );
};

export default CategoryStrip;
