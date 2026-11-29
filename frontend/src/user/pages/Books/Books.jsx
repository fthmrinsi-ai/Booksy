import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ChevronDown } from "lucide-react";
import api from "../../services/api";
import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import { getProducts } from "../../services/productService";
import booksPageAd from "../../../assets/books/books-page-ad.jpg";
import "./Books.css";
const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  return `${API_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
};
const Books = () => {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [categories, setCategories] = useState([]);
  const [priceRange, setPriceRange] = useState("All");
  const [selectedRating, setSelectedRating] = useState("All");
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [wishlist, setWishlist] = useState(() => {
    return JSON.parse(localStorage.getItem("wishlist")) || [];
  });

  const [sortBy, setSortBy] = useState("popularity");
  const [quickViewBook, setQuickViewBook] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const BOOKS_PER_PAGE = 15;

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
          soldCount: Number(product.soldCount || 0),
          description: product.description || "",
          image: getImageUrl(product.images?.[0]),

          images: product.images?.map(getImageUrl) || [],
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
        const response = await api.get("/user/categories");

        if (response.data.success) {
          setCategories(response.data.categories || []);
        }
      } catch (error) {
        console.error("Load categories error:", error);
      }
    };

    loadCategories();
  }, []);
  const openBookDetails = (book) => {
    navigate(`/books/${book.id}`);
  };

  const MAX_QUANTITY = 5;

  const handleAddToCart = (book) => {
    if (book.isAvailable === false || book.stock <= 0) {
      return;
    }

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingItem = cart.find((item) => item.id === book.id);

    if (existingItem) {
      const currentQuantity = existingItem.quantity || 1;
      if (currentQuantity >= MAX_QUANTITY || currentQuantity >= book.stock) {
        return;
      }
      existingItem.quantity += 1;
    } else {
      cart.push({
        ...book,
        quantity: 1,
      });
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

  const handleWishlist = (book) => {
    const currentWishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    const alreadyAdded = currentWishlist.some((item) => item.id === book.id);

    const updatedWishlist = alreadyAdded
      ? currentWishlist.filter((item) => item.id !== book.id)
      : [...currentWishlist, book];

    localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));
    setWishlist(updatedWishlist);
  };

  const filteredBooks = books
    .filter((book) => {
      if (selectedCategory === "All") return true;
      return book.category === selectedCategory;
    })
    .filter((book) => {
      if (priceRange === "All") return true;
      if (priceRange === "under200") return book.price < 200;
      if (priceRange === "200-500")
        return book.price >= 200 && book.price <= 500;
      if (priceRange === "500-1000")
        return book.price > 500 && book.price <= 1000;
      if (priceRange === "above1000") return book.price > 1000;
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
      if (selectedRating === "All") return true;
      return book.rating >= Number(selectedRating);
    })
    .sort((a, b) => {
      if (sortBy === "newest") {
        const dateA = new Date(a.publicationDate || 0).getTime() || 0;
        const dateB = new Date(b.publicationDate || 0).getTime() || 0;
        return dateB - dateA;
      }
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "popularity") return b.soldCount - a.soldCount;
      if (sortBy === "rating") return b.rating - a.rating;
      return 0;
    });

  const totalPages = Math.ceil(filteredBooks.length / BOOKS_PER_PAGE);
  const paginatedBooks = filteredBooks.slice(
    (currentPage - 1) * BOOKS_PER_PAGE,
    currentPage * BOOKS_PER_PAGE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, priceRange, selectedRating, searchTerm, sortBy]);

  const clearFilters = () => {
    setSelectedCategory("All");
    setPriceRange("All");
    setSelectedRating("All");
    setSortBy("popularity");
  };

  const activeFilterCount =
    (selectedCategory !== "All" ? 1 : 0) +
    (priceRange !== "All" ? 1 : 0) +
    (selectedRating !== "All" ? 1 : 0);

  const selectedCategoryData = categories.find(
    (category) => category.name === selectedCategory,
  );

  const categoryHeroImage =
    selectedCategory === "All"
      ? booksPageAd
      : selectedCategoryData?.heroImage
        ? getImageUrl(selectedCategoryData.heroImage)
        : booksPageAd;

  return (
    <>
      <HomeNavbar />

      <main className="books-page">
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

          <div className="books-layout">
            <aside
              className={`books-sidebar ${isMobileFiltersOpen ? "open" : ""}`}
            >
              <button
                type="button"
                className="mobile-filter-trigger"
                aria-expanded={isMobileFiltersOpen}
                onClick={() => setIsMobileFiltersOpen((prev) => !prev)}
              >
                <span className="mobile-filter-title-wrap">
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="mobile-filter-badge">
                      {activeFilterCount}
                    </span>
                  )}
                </span>
                <ChevronDown
                  size={18}
                  className={`mobile-filter-chevron ${
                    isMobileFiltersOpen ? "open" : ""
                  }`}
                />
              </button>

              <h2 className="desktop-filter-heading">Filters</h2>

              <div className="filters-dropdown-body">
                <div className="filter-group">
                  <h3>Categories</h3>

                  <label>
                    <input
                      type="radio"
                      name="category"
                      checked={selectedCategory === "All"}
                      onChange={() => setSelectedCategory("All")}
                    />
                    <span>All Books</span>
                  </label>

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

                <button className="clear-filter-btn" onClick={clearFilters}>
                  Clear Filters
                </button>
              </div>
            </aside>

            <div className="books-content">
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

              <div className="books-header">
                <div className="books-heading">
                  <h1>All Books</h1>
                  <p>
                    Showing{" "}
                    {filteredBooks.length === 0
                      ? 0
                      : (currentPage - 1) * BOOKS_PER_PAGE + 1}
                    –
                    {Math.min(
                      currentPage * BOOKS_PER_PAGE,
                      filteredBooks.length,
                    )}{" "}
                    of {filteredBooks.length} results
                  </p>
                </div>

                <div className="books-sort">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="newest">Newest Arrivals</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="popularity">Popularity</option>
                    <option value="rating">Top Rated</option>
                  </select>
                </div>
              </div>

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
                    {paginatedBooks.map((book) => (
                      <article
                        className={`book-card ${!book.isAvailable ? "out-of-stock" : ""}`}
                        key={book.id}
                      >
                        <div className="book-image-box">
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
                              size={16}
                              strokeWidth={2.1}
                              fill={
                                wishlist.some((item) => item.id === book.id)
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                          </button>

                          {!book.isAvailable && (
                            <span className="out-of-stock-badge">
                              OUT OF STOCK
                            </span>
                          )}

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
                            className={`quick-view-button ${
                              !book.isAvailable ? "disabled-stock-button" : ""
                            }`}
                            disabled={!book.isAvailable}
                            onClick={() => {
                              setQuickViewBook(book);
                              setAddedToCart(false);
                            }}
                          >
                            {book.isAvailable ? "Quick View" : "OUT OF STOCK"}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {!loading && !error && totalPages > 1 && (
                <div className="books-pagination">
                  <div className="books-pagination-buttons">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((page) => page - 1)}
                    >
                      ‹
                    </button>

                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1,
                    ).map((page) => (
                      <button
                        key={page}
                        className={currentPage === page ? "active" : ""}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((page) => page + 1)}
                    >
                      ›
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />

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
              {quickViewBook.stock <= 0 ? (
                <span className="out-of-stock-badge quick-stock-badge">
                  OUT OF STOCK
                </span>
              ) : (
                <span className="booksy-label">BOOKSY CURATED</span>
              )}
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
                  type="button"
                  className={
                    wishlist.some(
                      (item) => String(item.id) === String(quickViewBook.id),
                    )
                      ? "quick-wishlist-button active"
                      : "quick-wishlist-button"
                  }
                  onClick={() => handleWishlist(quickViewBook)}
                  aria-label={
                    wishlist.some(
                      (item) => String(item.id) === String(quickViewBook.id),
                    )
                      ? "Remove from wishlist"
                      : "Add to wishlist"
                  }
                >
                  <Heart
                    size={21}
                    fill={
                      wishlist.some(
                        (item) => String(item.id) === String(quickViewBook.id),
                      )
                        ? "currentColor"
                        : "none"
                    }
                  />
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

export default Books;
