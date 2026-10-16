import { ShoppingBag } from "lucide-react";

function BookCard({
  image,
  title,
  author,
  category,
  price,
  oldPrice,
  badge,
  averageRating = 0,
  totalReviews = 0,
}) {
  return (
    <div className="book-card">
      <div className="book-image-wrapper">
        {badge && <span className="book-badge">{badge}</span>}

        <img src={image} alt={title} className="book-image" />
      </div>

      <div className="book-card-info">
        <h3>{title}</h3>

        <p className="book-author">{author}</p>

        <p className="book-category">{category}</p>

        {/* Rating */}
        <div className="book-rating">
          <span className="rating-stars">
            {"★★★★★".split("").map((star, index) => (
              <span
                key={index}
                className={
                  index < Math.round(averageRating) ? "star active" : "star"
                }
              >
                ★
              </span>
            ))}
          </span>

          <span className="rating-number">
            {averageRating > 0 ? averageRating : "No rating"}
          </span>

          {totalReviews > 0 && (
            <span className="review-count">({totalReviews})</span>
          )}
        </div>

        <div className="book-bottom">
          <div>
            <span className="book-price">₹{price}</span>

            {oldPrice && <span className="old-price">₹{oldPrice}</span>}
          </div>

          <button className="cart-button">
            <ShoppingBag size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default BookCard;
