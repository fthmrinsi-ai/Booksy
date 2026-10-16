import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import axios from "axios";
import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import { getProducts } from "../../services/productService";
import booksPageAd from "../../../assets/books/books-page-ad.jpg";
import "./Books.css";

const Books = () => {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FILTER STATES

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [categories, setCategories] = useState([]);
  const [priceRange, setPriceRange] = useState("All");
  const [selectedRating, setSelectedRating] = useState("All");
  const [addedToCart, setAddedToCart] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [wishlist, setWishlist] = useState(() => {
    return JSON.parse(localStorage.getItem("wishlist")) || [];
  });

  const [sortBy, setSortBy] = useState("popularity");
  const [quickViewBook, setQuickViewBook] = useState(null);

  useEffect(() => {
    const loadBooks = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getProducts();
        const products = response.products || [];

        const formattedProducts = products.map((product) => ({
          id: product._id,
          title: product.title,
          author: product.author,
          category: product.category,
          price: product.price,
          discount: product.discount || 0,
          rating: product.averageRating || 0,
          reviews: product.totalReviews || 0,
          description: product.description || "",
          image: product.images?.[0]
            ? `http://localhost:5000${product.images[0]}`
            : "",

          images:
            product.images?.map((image) => `http://localhost:5000${image}`) ||
            [],

          stock: product.stockQuantity ?? 0,
          isAvailable:
            product.isActive !== false &&
            product.isDeleted !== true &&
            (product.stockQuantity ?? 0) > 0,

          publisher: product.publisher || "",
          language: product.language || "English",
          pages: product.pages || 0,
          publicationDate: product.publicationDate || "",
          edition: product.edition || "",
          isbn: product.isbn || "",
        }));

        setBooks(formattedProducts);
      } catch (error) {
        console.error("Load books error:", error);

        setError(error.response?.data?.message || "Failed to load books");
      } finally {
        setLoading(false);
      }
    };

    loadBooks();
  }, []);
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/user/categories",
        );

        if (response.data.success) {
          setCategories(response.data.categories);
        }
      } catch (error) {
        console.error("Load categories error:", error);
      }
    };

    loadCategories();
  }, []);
  // OPEN FULL BOOK DETAILS

  const openBookDetails = (book) => {
    navigate(`/books/${book.id}`);
  };

  const MAX_QUANTITY = 5;

  const handleAddToCart = (book) => {
    // Prevent unavailable/out-of-stock books
    if (book.isAvailable === false || book.stock <= 0) {
      return;
    }

    // Get existing cart
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    // Check if book is already in cart
    const existingItem = cart.find((item) => item.id === book.id);

    if (existingItem) {
      const currentQuantity = existingItem.quantity || 1;

      // Maximum quantity check
      if (currentQuantity >= MAX_QUANTITY) {
        return;
      }

      // Stock check
      if (currentQuantity >= book.stock) {
        return;
      }

      // Increase quantity
      existingItem.quantity += 1;
    } else {
      // Add new book
      cart.push({
        ...book,
        quantity: 1,
      });
    }

    // Save cart
    localStorage.setItem("cart", JSON.stringify(cart));

    // Remove book from wishlist when added to cart
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

    const updatedWishlist = wishlist.filter((item) => item.id !== book.id);

    localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));

    setWishlist(updatedWishlist);

    setAddedToCart(true);
  };
  const handleWishlist = (book) => {
    const currentWishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

    const alreadyAdded = currentWishlist.some((item) => item.id === book.id);

    let updatedWishlist;

    if (alreadyAdded) {
      updatedWishlist = currentWishlist.filter((item) => item.id !== book.id);
    } else {
      updatedWishlist = [...currentWishlist, book];
    }

    localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));

    setWishlist(updatedWishlist);
  };
  // FILTER BOOKS

  const filteredBooks = books
    .filter((book) => {
      if (selectedCategory === "All") {
        return true;
      }

      return book.category === selectedCategory;
    })

    .filter((book) => {
      if (priceRange === "All") {
        return true;
      }

      if (priceRange === "under200") {
        return book.price < 200;
      }

      if (priceRange === "200-500") {
        return book.price >= 200 && book.price <= 500;
      }

      if (priceRange === "500-1000") {
        return book.price > 500 && book.price <= 1000;
      }

      if (priceRange === "above1000") {
        return book.price > 1000;
      }

      return true;
    })
    .filter((book) => {
      const search = searchTerm.toLowerCase().trim();

      if (!search) return true;

      return (
        book.title?.toLowerCase().includes(search) ||
        book.author?.toLowerCase().includes(search) ||
        book.category?.toLowerCase().includes(search)
      );
    })
    .filter((book) => {
      if (selectedRating === "All") {
        return true;
      }

      return book.rating >= Number(selectedRating);
    })

    // SORT BOOKS

    .sort((a, b) => {
      if (sortBy === "price-low") {
        return a.price - b.price;
      }

      if (sortBy === "price-high") {
        return b.price - a.price;
      }

      if (sortBy === "rating") {
        return b.rating - a.rating;
      }

      // Popularity
      return b.reviews - a.reviews;
    });

  // CLEAR FILTERS
  const clearFilters = () => {
    setSelectedCategory("All");
    setPriceRange("All");
    setSelectedRating("All");
    setSortBy("popularity");
  };
  const selectedCategoryData = categories.find(
    (category) => category.name === selectedCategory,
  );
  const categoryHeroImage =
    selectedCategory === "All"
      ? booksPageAd
      : selectedCategoryData?.heroImage
        ? `http://localhost:5000${selectedCategoryData.heroImage}`
        : booksPageAd;
  return (
    <>
      {/* HOME NAVBAR */}
      <HomeNavbar />

      <main className="books-page">
        {/*BREADCRUMB*/}

        <div className="books-container">
          <div className="books-breadcrumb">
            <span className="breadcrumb-home">Home</span>
            <span className="breadcrumb-arrow">›</span>
            <span>Books</span>
            <div className="all-books-search">
              <div className="all-books-search-box">
                <span className="all-books-search-icon">⌕</span>

                <input
                  type="text"
                  placeholder="Search books..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* SIDEBAR + RIGHT CONTENT */}

          <div className="books-layout">
            {/* FILTER SIDEBAR */}
            <aside className="books-sidebar">
              <h2>Filters</h2>

              {/* CATEGORY */}

              <div className="filter-group">
                <h3>Categories</h3>

                {/* ALL BOOKS */}
                <label>
                  <input
                    type="radio"
                    name="category"
                    checked={selectedCategory === "All"}
                    onChange={() => setSelectedCategory("All")}
                  />

                  <span>All Books</span>
                </label>

                {/* DYNAMIC CATEGORIES */}
                {categories.map((category) => (
                  <label key={category._id}>
                    <input
                      type="radio"
                      name="category"
                      checked={selectedCategory === category.name}
                      onChange={() => setSelectedCategory(category.name)}
                    />

                    <span>{category.name}</span>
                  </label>
                ))}
              </div>

              {/* PRICE */}

              <div className="filter-group">
                <h3>Price</h3>

                <label>
                  <input
                    type="radio"
                    name="price"
                    checked={priceRange === "All"}
                    onChange={() => setPriceRange("All")}
                  />
                  <span>All Prices</span>
                </label>

                <label>
                  <input
                    type="radio"
                    name="price"
                    checked={priceRange === "under200"}
                    onChange={() => setPriceRange("under200")}
                  />
                  <span>Under ₹200</span>
                </label>

                <label>
                  <input
                    type="radio"
                    name="price"
                    checked={priceRange === "200-500"}
                    onChange={() => setPriceRange("200-500")}
                  />
                  <span>₹200 - ₹500</span>
                </label>

                <label>
                  <input
                    type="radio"
                    name="price"
                    checked={priceRange === "500-1000"}
                    onChange={() => setPriceRange("500-1000")}
                  />
                  <span>₹500 - ₹1000</span>
                </label>

                <label>
                  <input
                    type="radio"
                    name="price"
                    checked={priceRange === "above1000"}
                    onChange={() => setPriceRange("above1000")}
                  />
                  <span>Above ₹1000</span>
                </label>
              </div>

              {/* RATING */}

              <div className="filter-group">
                <h3>Rating</h3>

                <label>
                  <input
                    type="radio"
                    name="rating"
                    checked={selectedRating === "All"}
                    onChange={() => setSelectedRating("All")}
                  />
                  <span>All Ratings</span>
                </label>

                <label>
                  <input
                    type="radio"
                    name="rating"
                    checked={selectedRating === "4"}
                    onChange={() => setSelectedRating("4")}
                  />
                  <span>4★ & above</span>
                </label>

                <label>
                  <input
                    type="radio"
                    name="rating"
                    checked={selectedRating === "3"}
                    onChange={() => setSelectedRating("3")}
                  />
                  <span>3★ & above</span>
                </label>

                <label>
                  <input
                    type="radio"
                    name="rating"
                    checked={selectedRating === "2"}
                    onChange={() => setSelectedRating("2")}
                  />
                  <span>2★ & above</span>
                </label>
              </div>

              {/* CLEAR */}

              <button className="clear-filter-btn" onClick={clearFilters}>
                Clear Filters
              </button>
            </aside>
            {/* RIGHT SIDE */}
            <div className="books-content">
              {/* BOOK PAGE AD */}
              <div className="books-page-ad">
                <img
                  src={categoryHeroImage}
                  alt={
                    selectedCategory === "All"
                      ? "A World in Every Book"
                      : `${selectedCategory} books`
                  }
                />
              </div>
              {/* PAGE HEADER */}

              <div className="books-header">
                <div className="books-heading">
                  <h1>All Books</h1>

                  <p>
                    Showing 1–{filteredBooks.length} of {filteredBooks.length}{" "}
                    results
                  </p>
                </div>
              </div>

              {/* BOOK SECTION */}

              <section className="books-section">
                {loading ? (
                  <p>Loading books...</p>
                ) : error ? (
                  <p>{error}</p>
                ) : filteredBooks.length === 0 ? (
                  <div className="no-books">
                    <h2>No books found</h2>
                    <p>Try changing your filters.</p>
                  </div>
                ) : (
                  <div className="books-grid">
                    {filteredBooks.map((book) => (
                      <article className="book-card" key={book.id}>
                        {/* BOOK IMAGE */}

                        <div className="book-image-box">
                          {/* WISHLIST HEART */}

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

                          {/* BOOK IMAGE */}

                          <img
                            src={book.image}
                            alt={book.title}
                            onClick={() => openBookDetails(book)}
                          />
                        </div>

                        {/* BOOK INFORMATION */}

                        <div className="book-card-details">
                          <h3>{book.title}</h3>

                          <p className="book-author">{book.author}</p>

                          <div className="book-rating">
                            <span>
                              {"★★★★★".split("").map((star, index) => (
                                <span
                                  key={index}
                                  className={
                                    index < Math.round(book.rating)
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

                          <div className="book-price">₹{book.price}</div>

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
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </main>

      {/*FOOTrt*/}

      <Footer />

      {/* QUICK VIEW MODAL*/}

      {quickViewBook && (
        <div
          className="quick-view-overlay"
          onClick={() => setQuickViewBook(null)}
        >
          <div
            className="quick-view-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* CLOSE */}

            <button
              className="close-quick-view"
              onClick={() => setQuickViewBook(null)}
            >
              ×
            </button>

            {/* IMAGE */}

            <div className="quick-view-image">
              <img src={quickViewBook.image} alt={quickViewBook.title} />
            </div>

            {/* CONTENT */}

            <div className="quick-view-content">
              <span className="booksy-label">BOOKSY CURATED</span>

              <h2>{quickViewBook.title}</h2>

              <p className="quick-author">{quickViewBook.author}</p>

              <div className="quick-rating">
                <span>★★★★★</span>

                <small>
                  {quickViewBook.rating} ({quickViewBook.reviews} Reviews)
                </small>
              </div>

              <div className="quick-price">₹{quickViewBook.price}</div>

              <p className="quick-description">{quickViewBook.description}</p>

              {/* VIEW DETAILS */}

              {/* ADD TO CART + WISHLIST */}

              <div className="quick-view-actions">
                <button
                  className="quick-add-cart-button"
                  onClick={() => handleAddToCart(quickViewBook)}
                  disabled={
                    quickViewBook.isAvailable === false ||
                    quickViewBook.stock <= 0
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

              {/* VIEW DETAILS */}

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

export default Books;
