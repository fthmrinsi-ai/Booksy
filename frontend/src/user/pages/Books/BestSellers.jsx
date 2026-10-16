import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import axios from "axios";

import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import { getBestsellers } from "../../services/productService";
import bestsellersBanner from "../../../assets/books/bestsellers-banner.jpg";
import "./Books.css";

const Bestsellers = () => {
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [priceRange, setPriceRange] = useState("All");
  const [selectedRating, setSelectedRating] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("popularity");

  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("wishlist")) || [];
    } catch {
      return [];
    }
  });

  const [quickViewBook, setQuickViewBook] = useState(null);
  const [addedToCart, setAddedToCart] = useState(false);

  // LOAD BESTSELLERS
  useEffect(() => {
    const loadBooks = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getBestsellers();
        const products = response.products || [];

        const formattedProducts = products.map((product) => ({
          id: product._id,
          title: product.title,
          author: product.author,
          category: product.category,
          price: Number(product.price || 0),
          discount: Number(product.discount || 0),
          rating: Number(product.averageRating ?? product.rating ?? 0),
          reviews: Number(product.totalReviews ?? product.ratingCount ?? 0),
          soldCount: Number(product.soldCount || 0),
          description: product.description || "",
          image: product.images?.[0]
            ? `http://localhost:5000${product.images[0]}`
            : "",
          images:
            product.images?.map((image) => `http://localhost:5000${image}`) ||
            [],
          stock: Number(product.stockQuantity ?? 0),
          isAvailable:
            product.isActive !== false &&
            product.isDeleted !== true &&
            Number(product.stockQuantity ?? 0) > 0,
          publisher: product.publisher || "",
          language: product.language || "English",
          pages: product.pages || 0,
          publicationDate: product.publicationDate || "",
          edition: product.edition || "",
          isbn: product.isbn || "",
        }));

        // Preserve the ranking received from the backend.
        setBooks(formattedProducts);
      } catch (error) {
        console.error("Load bestsellers error:", error);
        setError(error.response?.data?.message || "Failed to load bestsellers");
      } finally {
        setLoading(false);
      }
    };

    loadBooks();
  }, []);

  // LOAD CATEGORIES
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/user/categories",
        );

        if (response.data.success) {
          setCategories(response.data.categories || []);
        }
      } catch (error) {
        console.error("Load categories error:", error);
      }
    };

    loadCategories();
  }, []);

  // OPEN BOOK DETAILS
  const openBookDetails = (book) => {
    navigate(`/books/${book.id}`);
  };

  // ADD TO CART
  const handleAddToCart = (book) => {
    if (!book.isAvailable || book.stock <= 0) return;

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingItem = cart.find((item) => item.id === book.id);
    const maxQuantity = 5;

    if (existingItem) {
      const quantity = Number(existingItem.quantity || 1);

      if (quantity >= maxQuantity || quantity >= book.stock) {
        return;
      }

      existingItem.quantity = quantity + 1;
    } else {
      cart.push({ ...book, quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    const currentWishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

    const updatedWishlist = currentWishlist.filter(
      (item) => item.id !== book.id,
    );

    localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));

    setWishlist(updatedWishlist);
    setAddedToCart(true);
  };

  // WISHLIST
  const handleWishlist = (book) => {
    const currentWishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

    const alreadyAdded = currentWishlist.some((item) => item.id === book.id);

    const updatedWishlist = alreadyAdded
      ? currentWishlist.filter((item) => item.id !== book.id)
      : [...currentWishlist, book];

    localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));

    setWishlist(updatedWishlist);
  };

  // FILTER AND SORT
  const filteredBooks = books
    .filter(
      (book) =>
        selectedCategory === "All" || book.category === selectedCategory,
    )
    .filter((book) => {
      if (priceRange === "under200") return book.price < 200;
      if (priceRange === "200-500")
        return book.price >= 200 && book.price <= 500;
      if (priceRange === "500-1000")
        return book.price > 500 && book.price <= 1000;
      if (priceRange === "above1000") return book.price > 1000;
      return true;
    })
    .filter((book) => {
      const search = searchTerm.trim().toLowerCase();

      return (
        !search ||
        book.title?.toLowerCase().includes(search) ||
        book.author?.toLowerCase().includes(search) ||
        book.category?.toLowerCase().includes(search)
      );
    })
    .filter(
      (book) =>
        selectedRating === "All" || book.rating >= Number(selectedRating),
    )
    .sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;

      // Default: highest number of copies ordered first.
      return b.soldCount - a.soldCount;
    });

  const clearFilters = () => {
    setSelectedCategory("All");
    setPriceRange("All");
    setSelectedRating("All");
    setSearchTerm("");
    setSortBy("popularity");
  };

  return (
    <>
      <HomeNavbar />

      <main className="books-page">
        <div className="books-container">
          <div className="books-breadcrumb">
            <span
              className="breadcrumb-home"
              onClick={() => navigate("/home")}
              style={{ cursor: "pointer" }}
            >
              Home
            </span>

            <span className="breadcrumb-arrow">›</span>
            <span>Bestsellers</span>

            <div className="all-books-search">
              <div className="all-books-search-box">
                <span className="all-books-search-icon">⌕</span>
                <input
                  type="text"
                  placeholder="Search bestsellers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="books-layout">
            {/* FILTER SIDEBAR */}
            <aside className="books-sidebar">
              <h2>Filters</h2>

              <div className="filter-group">
                <h3>Categories</h3>

                <label>
                  <input
                    type="radio"
                    name="bestseller-category"
                    checked={selectedCategory === "All"}
                    onChange={() => setSelectedCategory("All")}
                  />
                  <span>All Categories</span>
                </label>

                {categories.map((category) => (
                  <label key={category._id}>
                    <input
                      type="radio"
                      name="bestseller-category"
                      checked={selectedCategory === category.name}
                      onChange={() => setSelectedCategory(category.name)}
                    />
                    <span>{category.name}</span>
                  </label>
                ))}
              </div>

              <div className="filter-group">
                <h3>Price</h3>

                {[
                  ["All", "All Prices"],
                  ["under200", "Under ₹200"],
                  ["200-500", "₹200 - ₹500"],
                  ["500-1000", "₹500 - ₹1000"],
                  ["above1000", "Above ₹1000"],
                ].map(([value, label]) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name="bestseller-price"
                      checked={priceRange === value}
                      onChange={() => setPriceRange(value)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <div className="filter-group">
                <h3>Rating</h3>

                {[
                  ["All", "All Ratings"],
                  ["4", "4★ & above"],
                  ["3", "3★ & above"],
                  ["2", "2★ & above"],
                ].map(([value, label]) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name="bestseller-rating"
                      checked={selectedRating === value}
                      onChange={() => setSelectedRating(value)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <button className="clear-filter-btn" onClick={clearFilters}>
                Clear Filters
              </button>
            </aside>

            {/* BESTSELLERS CONTENT */}
            <div className="books-content">
              <div className="books-page-ad">
                <img src={bestsellersBanner} alt="Booksy Bestsellers" />
              </div>

              <div className="books-header">
                <div className="books-heading">
                  <h1>Bestsellers</h1>
                  <p>
                    Showing {filteredBooks.length} bestseller
                    {filteredBooks.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <section className="books-section">
                {loading ? (
                  <p>Loading bestsellers...</p>
                ) : error ? (
                  <p>{error}</p>
                ) : filteredBooks.length === 0 ? (
                  <div className="no-books">
                    <h2>No bestsellers available</h2>
                    <p>Try changing your filters or check back later.</p>
                  </div>
                ) : (
                  <div className="books-grid">
                    {filteredBooks.map((book, index) => {
                      const discountedPrice =
                        book.price * (1 - book.discount / 100);

                      return (
                        <article className="book-card" key={book.id}>
                          <div className="book-image-box">
                            <span className="bestseller-rank">
                              #{index + 1} Bestseller
                            </span>

                            <button
                              type="button"
                              className={`wishlist-heart ${
                                wishlist.some((item) => item.id === book.id)
                                  ? "active"
                                  : ""
                              }`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleWishlist(book);
                              }}
                              aria-label="Add to wishlist"
                            >
                              <Heart
                                size={19}
                                strokeWidth={2}
                                fill={
                                  wishlist.some((item) => item.id === book.id)
                                    ? "currentColor"
                                    : "none"
                                }
                              />
                            </button>

                            <img
                              src={book.image}
                              alt={book.title}
                              onClick={() => openBookDetails(book)}
                            />
                          </div>

                          <div className="book-card-details">
                            <h3>{book.title}</h3>
                            <p className="book-author">{book.author}</p>

                            <div className="book-rating">
                              <span>
                                {"★★★★★".split("").map((star, starIndex) => (
                                  <span
                                    key={starIndex}
                                    className={
                                      starIndex < Math.round(book.rating)
                                        ? "active-star"
                                        : ""
                                    }
                                  >
                                    ★
                                  </span>
                                ))}
                              </span>
                              <small>
                                {book.rating > 0 ? book.rating : "No rating"}
                              </small>
                            </div>

                            <p className="bestseller-sold-count">
                              {book.soldCount}{" "}
                              {book.soldCount === 1 ? "copy" : "copies"} ordered
                            </p>

                            <div className="offer-price-row">
                              <span className="offer-current-price">
                                ₹{discountedPrice.toFixed(2)}
                              </span>

                              {book.discount > 0 && (
                                <span className="offer-original-price">
                                  ₹{book.price.toFixed(2)}
                                </span>
                              )}
                            </div>

                            <button
                              className="quick-view-button"
                              onClick={() => {
                                setQuickViewBook(book);
                                setAddedToCart(false);
                              }}
                            >
                              Quick View
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* QUICK VIEW MODAL */}
      {quickViewBook && (
        <div
          className="quick-view-overlay"
          onClick={() => setQuickViewBook(null)}
        >
          <div
            className="quick-view-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-quick-view"
              onClick={() => setQuickViewBook(null)}
            >
              ×
            </button>

            <div className="quick-view-image">
              <img src={quickViewBook.image} alt={quickViewBook.title} />
            </div>

            <div className="quick-view-content">
              <span className="booksy-label">BOOKSY BESTSELLER</span>

              <h2>{quickViewBook.title}</h2>
              <p className="quick-author">{quickViewBook.author}</p>

              <div className="quick-rating">
                <span>★★★★★</span>
                <small>
                  {quickViewBook.rating} ({quickViewBook.reviews} Reviews)
                </small>
              </div>

              <div className="quick-price">
                ₹
                {(
                  quickViewBook.price *
                  (1 - quickViewBook.discount / 100)
                ).toFixed(2)}
                {quickViewBook.discount > 0 && (
                  <span className="offer-original-price">
                    ₹{quickViewBook.price.toFixed(2)}
                  </span>
                )}
              </div>

              <p className="quick-description">{quickViewBook.description}</p>

              <p className="bestseller-sold-count">
                {quickViewBook.soldCount} copies ordered
              </p>

              <div className="quick-view-actions">
                <button
                  className="quick-add-cart-button"
                  onClick={() => handleAddToCart(quickViewBook)}
                  disabled={
                    !quickViewBook.isAvailable || quickViewBook.stock <= 0
                  }
                >
                  {quickViewBook.stock <= 0
                    ? "Out of Stock"
                    : addedToCart
                      ? "Product Added to Cart"
                      : "Add to Cart"}
                </button>

                <button
                  className={
                    wishlist.some((item) => item.id === quickViewBook.id)
                      ? "quick-wishlist-button active"
                      : "quick-wishlist-button"
                  }
                  onClick={() => handleWishlist(quickViewBook)}
                  aria-label="Add to wishlist"
                >
                  ♡
                </button>
              </div>

              <button
                className="view-details-button"
                onClick={() => openBookDetails(quickViewBook)}
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Bestsellers;
