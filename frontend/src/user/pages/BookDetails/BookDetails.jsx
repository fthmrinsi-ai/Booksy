import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  Truck,
  Package,
  ShieldCheck,
  BookOpen,
  UserRound,
  Tag,
  Globe,
  FileText,
  Building2,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
} from "lucide-react";

import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import { getProduct, getProducts } from "../../services/productService";
import "./BookDetails.css";
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (image) => {
  if (!image) return "";

  if (
    image.startsWith("http://localhost:5000") ||
    image.startsWith("http://127.0.0.1:5000")
  ) {
    return image.replace(
      /^http:\/\/(localhost|127\.0\.0\.1):5000/,
      API_BASE_URL,
    );
  }

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const getProductId = (product) => product?._id || product?.id;

const getOriginalPrice = (product) => {
  const explicitOriginalPrice = Number(
    product?.originalPrice ??
      product?.mrp ??
      product?.compareAtPrice ??
      product?.regularPrice ??
      0,
  );

  const sellingPrice = Number(product?.price || 0);

  if (explicitOriginalPrice > sellingPrice && explicitOriginalPrice > 0) {
    return explicitOriginalPrice;
  }

  // If the database stores a discount percentage but not MRP,
  // calculate the implied original price from the selling price.
  const storedDiscount = Number(product?.discount || 0);

  if (storedDiscount > 0 && storedDiscount < 100 && sellingPrice > 0) {
    return Math.round(sellingPrice / (1 - storedDiscount / 100));
  }

  return 0;
};

const getDiscountPercentage = (originalPrice, sellingPrice) => {
  if (!originalPrice || originalPrice <= sellingPrice || sellingPrice < 0) {
    return 0;
  }

  return Math.round(((originalPrice - sellingPrice) / originalPrice) * 100);
};

const BookDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const [relatedBooks, setRelatedBooks] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [selectedRating, setSelectedRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);

  // LOAD BOOK DETAILS
  useEffect(() => {
    let cancelled = false;

    const loadBook = async () => {
      try {
        setLoading(true);
        setError("");
        setBook(null);
        setSelectedImage(0);
        setQuantity(1);
        setAddedToCart(false);
        setDescriptionExpanded(false);

        const response = await getProduct(id);
        const product = response?.product;

        if (!product) {
          throw new Error("Book not found.");
        }

        const images = Array.isArray(product.images)
          ? product.images.map(getImageUrl).filter(Boolean)
          : [];

        const formattedBook = {
          ...product,
          id: product._id || product.id,
          title: product.title || "Untitled Book",
          author: product.author || "Unknown Author",
          category:
            typeof product.category === "object"
              ? product.category?.name || "Books"
              : product.category || "Books",
          price: Number(product.price || 0),
          discount: Number(product.discount || 0),
          originalPrice: getOriginalPrice(product),
          description: product.description || "",
          images,
          image: images[0] || "",
          stock: Number(product.stockQuantity ?? 0),
          language: product.language || "",
          publisher: product.publisher || "",
          pages: product.pages || "",
          edition: product.edition || "",
          format: product.format || "",
          isbn: product.isbn || "",
          isAvailable:
            product.isActive !== false &&
            product.isDeleted !== true &&
            Number(product.stockQuantity ?? 0) > 0,
        };

        if (!cancelled) {
          setBook(formattedBook);
        }
      } catch (err) {
        console.error("Load book error:", err);

        if (!cancelled) {
          setBook(null);
          setError(
            err.response?.data?.message ||
              err.message ||
              "This book is currently unavailable.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadBook();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // LOAD RELATED BOOKS
  useEffect(() => {
    let cancelled = false;

    const loadRelatedBooks = async () => {
      try {
        const response = await getProducts();
        const products = response?.products || [];

        const currentCategory =
          typeof book?.category === "object"
            ? book.category?.name
            : book?.category;

        const related = products
          .filter((product) => {
            const productCategory =
              typeof product.category === "object"
                ? product.category?.name
                : product.category;

            return (
              String(getProductId(product)) !== String(id) &&
              productCategory === currentCategory &&
              product.isActive !== false &&
              product.isDeleted !== true &&
              Number(product.stockQuantity ?? 0) > 0
            );
          })
          .slice(0, 6)
          .map((product) => ({
            ...product,
            id: getProductId(product),
            title: product.title || "Untitled Book",
            author: product.author || "Unknown Author",
            price: Number(product.price || 0),
            originalPrice: getOriginalPrice(product),
            discount: Number(product.discount || 0),
            rating: Number(product.rating || 0),
            image: getImageUrl(product.images?.[0]),
          }));

        if (!cancelled) {
          setRelatedBooks(related);
        }
      } catch (err) {
        console.error("Load related books error:", err);

        if (!cancelled) {
          setRelatedBooks([]);
        }
      }
    };

    if (book?.category) {
      loadRelatedBooks();
    }

    return () => {
      cancelled = true;
    };
  }, [book, id]);

  // LOAD REVIEWS
  const loadReviews = async () => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/user/reviews/${id}`,
      );

      if (response.data?.success) {
        const loadedReviews = response.data.reviews || [];

        setReviews(loadedReviews);
        setAverageRating(Number(response.data.averageRating || 0));
        setTotalReviews(
          Number(response.data.totalReviews ?? loadedReviews.length),
        );
      }
    } catch (err) {
      console.error("Load reviews error:", err);
    }
  };

  useEffect(() => {
    if (id) {
      loadReviews();
    }
  }, [id]);

  // WISHLIST STATUS
  useEffect(() => {
    if (!book?.id) return;

    try {
      const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");

      setIsWishlisted(
        wishlist.some((item) => String(getProductId(item)) === String(book.id)),
      );
    } catch {
      setIsWishlisted(false);
    }
  }, [book?.id]);

  const bookImages =
    book?.images?.length > 0 ? book.images : book?.image ? [book.image] : [];

  const originalPrice = book ? book.originalPrice : 0;
  const sellingPrice = book ? book.price : 0;
  const discount = getDiscountPercentage(originalPrice, sellingPrice);
  const stock = book?.stock ?? 0;
  const isAvailable = Boolean(book?.isAvailable && stock > 0);
  const maxOrderQuantity = Math.min(stock, 5);

  const increaseQuantity = () => {
    setQuantity((current) => Math.min(current + 1, maxOrderQuantity));
  };
  const decreaseQuantity = () => {
    setQuantity((current) => Math.max(current - 1, 1));
  };

  // ADD TO CART
  const handleAddToCart = () => {
    if (!book || !isAvailable) return;

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const existingIndex = cart.findIndex(
        (item) => String(getProductId(item)) === String(book.id),
      );

      const existingQuantity =
        existingIndex >= 0 ? Number(cart[existingIndex].quantity || 1) : 0;

      if (existingQuantity + quantity > 5) {
        setError("You can add a maximum of 5 copies of this book.");
        return;
      }

      if (existingQuantity + quantity > stock) {
        setError(`Only ${stock} copies are currently available.`);
        return;
      }

      if (existingIndex >= 0) {
        cart[existingIndex].quantity = existingQuantity + quantity;
      } else {
        cart.push({
          ...book,
          id: book.id,
          quantity,
        });
      }

      localStorage.setItem("cart", JSON.stringify(cart));

      const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");

      localStorage.setItem(
        "wishlist",
        JSON.stringify(
          wishlist.filter(
            (item) => String(getProductId(item)) !== String(book.id),
          ),
        ),
      );

      setIsWishlisted(false);
      setAddedToCart(true);
      setError("");
    } catch (err) {
      console.error("Add to cart error:", err);
      setError("Unable to add this book to your cart.");
    }
  };

  // BUY NOW
  const handleBuyNow = () => {
    if (!book || !isAvailable) return;
    if (quantity > 5 || quantity > stock) {
      setError("You can order a maximum of 5 copies of this book.");
      return;
    }
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const buyNowItem = {
      ...book,
      quantity,
    };

    localStorage.setItem("buyNowItem", JSON.stringify(buyNowItem));

    navigate("/checkout", {
      state: {
        fromBuyNow: true,
        book: buyNowItem,
      },
    });
  };

  // WISHLIST
  const handleToggleWishlist = () => {
    if (!book) return;

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");

      const exists = wishlist.some(
        (item) => String(getProductId(item)) === String(book.id),
      );

      const updatedWishlist = exists
        ? wishlist.filter(
            (item) => String(getProductId(item)) !== String(book.id),
          )
        : [...wishlist, { ...book, id: book.id }];

      localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));
      setIsWishlisted(!exists);
    } catch (err) {
      console.error("Wishlist error:", err);
      setError("Unable to update your wishlist.");
    }
  };

  // SUBMIT REVIEW
  const handleSubmitReview = async () => {
    setReviewError("");
    setReviewSuccess("");

    if (!selectedRating) {
      setReviewError("Please select a rating.");
      return;
    }

    if (!reviewText.trim()) {
      setReviewError("Please write a short review.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/user/reviews`,
        {
          productId: book.id,
          rating: selectedRating,
          review: reviewText.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data?.success) {
        setReviewSuccess("Your review has been submitted successfully.");
        setSelectedRating(0);
        setReviewText("");
        await loadReviews();
      } else {
        setReviewError(
          response.data?.message || "Unable to submit your review.",
        );
      }
    } catch (err) {
      setReviewError(
        err.response?.data?.message || "Failed to submit your review.",
      );
    }
  };

  const handleOpenRelatedBook = (relatedBook) => {
    navigate(`/books/${relatedBook.id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatPrice = (price) => Number(price || 0).toLocaleString("en-IN");

  const renderStars = (rating) => (
    <span className="rating-stars" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={star <= Math.round(rating) ? "star active" : "star"}
        >
          ★
        </span>
      ))}
    </span>
  );

  if (loading) {
    return (
      <>
        <HomeNavbar />
        <div className="book-details-loading">
          <p>Opening your next reading journey...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (error && !book) {
    return (
      <>
        <HomeNavbar />
        <main className="product-unavailable">
          <div className="unavailable-box">
            <div className="unavailable-icon">
              <BookOpen size={42} />
            </div>
            <h2>Book Unavailable</h2>
            <p>{error}</p>
            <button onClick={() => navigate("/books")}>
              Continue Shopping
            </button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!book) return null;

  const ratingCounts = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((review) => Number(review.rating) === rating).length,
  }));

  const descriptionLimit = 330;
  const isLongDescription = book.description.length > descriptionLimit;

  const visibleDescription =
    descriptionExpanded || !isLongDescription
      ? book.description
      : `${book.description.slice(0, descriptionLimit).trim()}...`;

  return (
    <>
      <HomeNavbar />

      <main className="book-details-page">
        <div className="book-details-container">
          {/* Breadcrumb */}
          <nav className="details-breadcrumb" aria-label="Breadcrumb">
            <button onClick={() => navigate("/home")}>Home</button>
            <ChevronRight size={14} />
            <button onClick={() => navigate("/books")}>Books</button>
            <ChevronRight size={14} />
            <span>{book.category}</span>
            <ChevronRight size={14} />
            <span className="current">{book.title}</span>
          </nav>

          {/* Main product section */}
          <section className="product-details">
            {/* Book image gallery */}
            <div className="product-gallery">
              {bookImages.length > 1 && (
                <div className="thumbnail-list">
                  {bookImages.map((image, index) => (
                    <button
                      type="button"
                      key={`${image}-${index}`}
                      className={
                        selectedImage === index
                          ? "thumbnail active"
                          : "thumbnail"
                      }
                      onClick={() => setSelectedImage(index)}
                      aria-label={`View image ${index + 1}`}
                    >
                      <img
                        src={image}
                        alt={`${book.title} view ${index + 1}`}
                      />
                    </button>
                  ))}
                </div>
              )}

              <div className="main-product-image">
                {bookImages.length > 0 ? (
                  <img
                    src={bookImages[selectedImage] || bookImages[0]}
                    alt={book.title}
                  />
                ) : (
                  <BookOpen size={90} strokeWidth={1} />
                )}

                <button
                  type="button"
                  className="booksy-wishlist-button"
                  onClick={handleToggleWishlist}
                  aria-label={
                    isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                  }
                >
                  <Heart
                    size={21}
                    fill={isWishlisted ? "currentColor" : "none"}
                  />
                </button>

                <span className="zoom-label">Book cover</span>
              </div>
            </div>

            {/* Product information */}
            <div className="product-info">
              <span className="product-category">{book.category}</span>

              <h1>{book.title}</h1>

              <p className="product-author">
                by <strong>{book.author}</strong>
              </p>

              <div className="product-rating">
                {renderStars(averageRating)}
                <span className="rating-value">{averageRating.toFixed(1)}</span>
                <span className="review-count">
                  ({totalReviews.toLocaleString("en-IN")} Reviews)
                </span>
              </div>

              <div className="price-section">
                <span className="current-price">
                  ₹{formatPrice(sellingPrice)}
                </span>

                {discount > 0 && (
                  <>
                    <span className="original-price">
                      ₹{formatPrice(originalPrice)}
                    </span>
                    <span className="discount">{discount}% OFF</span>
                  </>
                )}
              </div>

              <p className="tax-info">Inclusive of all taxes</p>

              {book.edition && (
                <p className="book-edition">
                  Edition: <strong>{book.edition}</strong>
                </p>
              )}

              <p className="product-short-description">
                {book.description
                  ? book.description.slice(0, 180)
                  : "Discover your next favourite book with Booksy."}
                {book.description.length > 180 ? "..." : ""}
              </p>

              <div className="stock-section">
                {isAvailable ? (
                  <>
                    <span className="stock-dot">●</span>
                    <span className="in-stock">In Stock</span>
                    <span className="stock-count">({stock} available)</span>
                  </>
                ) : (
                  <span className="out-of-stock">Out of Stock</span>
                )}
              </div>

              {isAvailable && (
                <div className="quantity-section">
                  <span>Quantity</span>
                  <div className="quantity-control">
                    <button
                      type="button"
                      onClick={decreaseQuantity}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      onClick={increaseQuantity}
                      disabled={quantity >= maxOrderQuantity}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {error && book && (
                <p className="review-error" role="alert">
                  {error}
                </p>
              )}

              <div className="product-actions">
                <button
                  type="button"
                  className="add-cart-btn"
                  onClick={handleAddToCart}
                  disabled={!isAvailable || addedToCart}
                >
                  <ShoppingCart size={18} />
                  {addedToCart ? "Added to Cart" : "Add to Cart"}
                </button>

                <button
                  type="button"
                  className="buy-now-btn"
                  onClick={handleBuyNow}
                  disabled={!isAvailable}
                >
                  Buy Now
                </button>
              </div>

              <div className="delivery-info">
                <div className="delivery-item">
                  <Truck size={28} strokeWidth={1.5} />
                  <div>
                    <strong>Free Delivery</strong>
                    <p>On orders above ₹499</p>
                  </div>
                </div>

                <div className="delivery-item">
                  <Package size={27} strokeWidth={1.5} />
                  <div>
                    <strong>Easy Returns</strong>
                    <p>7 days return policy</p>
                  </div>
                </div>

                <div className="delivery-item">
                  <ShieldCheck size={27} strokeWidth={1.5} />
                  <div>
                    <strong>Secure Payment</strong>
                    <p>Secure checkout</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Product highlights */}
          <section className="highlights-section">
            <h2>Product Highlights</h2>

            <div className="highlights-grid">
              <div className="highlight-item">
                <UserRound size={22} />
                <span>Author</span>
                <strong>{book.author}</strong>
              </div>

              <div className="highlight-item">
                <Tag size={22} />
                <span>Category</span>
                <strong>{book.category}</strong>
              </div>

              {book.language && (
                <div className="highlight-item">
                  <Globe size={22} />
                  <span>Language</span>
                  <strong>{book.language}</strong>
                </div>
              )}

              {book.format && (
                <div className="highlight-item">
                  <BookOpen size={22} />
                  <span>Format</span>
                  <strong>{book.format}</strong>
                </div>
              )}

              {book.pages && (
                <div className="highlight-item">
                  <FileText size={22} />
                  <span>Pages</span>
                  <strong>{book.pages}</strong>
                </div>
              )}

              {book.publisher && (
                <div className="highlight-item">
                  <Building2 size={22} />
                  <span>Publisher</span>
                  <strong>{book.publisher}</strong>
                </div>
              )}
            </div>
          </section>

          {/* About the book */}
          <section className="description-section">
            <div>
              <h2>About the Book</h2>

              <p>
                {visibleDescription ||
                  "More details about this book will be available soon."}
              </p>

              {isLongDescription && (
                <button
                  type="button"
                  className="booksy-read-more"
                  onClick={() =>
                    setDescriptionExpanded((previous) => !previous)
                  }
                >
                  {descriptionExpanded ? "Read Less" : "Read More"}
                  <ChevronDown
                    size={16}
                    className={descriptionExpanded ? "rotated" : ""}
                  />
                </button>
              )}

              {book.isbn && <p className="book-isbn">ISBN: {book.isbn}</p>}
            </div>
          </section>

          {/* Customer reviews */}
          <section className="reviews-section" id="customer-reviews">
            <h2>Customer Reviews</h2>

            <div className="reviews-summary">
              <div className="overall-rating">
                <strong>{averageRating.toFixed(1)}</strong>
                <div>
                  {renderStars(averageRating)}
                  <p>{totalReviews.toLocaleString("en-IN")} Reviews</p>
                </div>
              </div>

              <div className="rating-bars">
                {ratingCounts.map(({ rating, count }) => {
                  const percentage =
                    totalReviews > 0 ? (count / totalReviews) * 100 : 0;

                  return (
                    <div className="rating-bar" key={rating}>
                      <span>{rating} ★</span>
                      <div className="bar">
                        <div
                          className="bar-fill"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span>{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Write a review */}
            <div className="write-review">
              <h3>Share Your Thoughts</h3>

              <div className="select-rating">
                <span>Your Rating:</span>

                <div className="rating-select-stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      className={star <= selectedRating ? "selected" : ""}
                      onClick={() => setSelectedRating(star)}
                      aria-label={`Rate ${star} stars`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={reviewText}
                onChange={(event) => setReviewText(event.target.value)}
                placeholder="What did you think about this book?"
                rows={4}
              />

              {reviewError && (
                <p className="review-error" role="alert">
                  {reviewError}
                </p>
              )}

              {reviewSuccess && (
                <p className="review-success" role="status">
                  {reviewSuccess}
                </p>
              )}

              <button
                type="button"
                className="submit-review-btn"
                onClick={handleSubmitReview}
              >
                Submit Review
              </button>
            </div>

            {/* Actual reviews from the API */}
            <div className="customer-reviews-list">
              {reviews.length === 0 ? (
                <p className="no-reviews">
                  No reviews yet. Be the first to review this book.
                </p>
              ) : (
                reviews.map((item) => (
                  <article className="customer-review" key={item._id}>
                    <div className="review-top">
                      <strong>{item.user?.name || "Reader"}</strong>
                      {renderStars(Number(item.rating || 0))}
                    </div>

                    {item.review && <p>{item.review}</p>}

                    <small>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "Booksy reader"}
                    </small>
                  </article>
                ))
              )}
            </div>
          </section>

          {/* Recommended books */}
          {relatedBooks.length > 0 && (
            <section className="related-section">
              <div className="related-header">
                <h2>You May Also Like</h2>

                <button type="button" onClick={() => navigate("/books")}>
                  View All <ArrowRight size={15} />
                </button>
              </div>

              <div className="related-grid">
                {relatedBooks.map((relatedBook) => {
                  const relatedDiscount = getDiscountPercentage(
                    relatedBook.originalPrice,
                    relatedBook.price,
                  );

                  return (
                    <article
                      className="related-card"
                      key={relatedBook.id}
                      onClick={() => handleOpenRelatedBook(relatedBook)}
                    >
                      <div className="related-image">
                        {relatedBook.image ? (
                          <img
                            src={relatedBook.image}
                            alt={relatedBook.title}
                            loading="lazy"
                          />
                        ) : (
                          <BookOpen size={45} strokeWidth={1} />
                        )}
                      </div>

                      <h3>{relatedBook.title}</h3>
                      <p>{relatedBook.author}</p>

                      <div className="related-rating">
                        {"★★★★★"}
                        <small>
                          {Number(relatedBook.rating || 0).toFixed(1)}
                        </small>
                      </div>

                      <strong>₹{formatPrice(relatedBook.price)}</strong>

                      {relatedDiscount > 0 && (
                        <div className="related-discount">
                          <span>₹{formatPrice(relatedBook.originalPrice)}</span>
                          <small>{relatedDiscount}% OFF</small>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default BookDetails;
