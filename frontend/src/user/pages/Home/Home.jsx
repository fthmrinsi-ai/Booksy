import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import CategoryStrip from "../../components/CategoryStrip/CategoryStrip";
import "./Home.css";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ChevronLeft, ChevronRight } from "lucide-react";

import { getProducts, getBestsellers } from "../../services/productService";

import hero1 from "../../../assets/home/hero-1.jpg";
import hero2 from "../../../assets/home/hero-2.jpg";
import hero3 from "../../../assets/home/hero-3.jpg";
import offersBanner from "../../../assets/home/offers-banner.jpg";

import "./Home.css";

const heroSlides = [
  {
    image: hero1,
    eyebrow: "EXPLORE OUR COLLECTION",
    title: "Great Books,\nGreater Moments",
    description:
      "Read more, discover more, and let every story take you somewhere new.",
    button: "Shop Now",
    link: "/books",
  },
  {
    image: hero2,
    eyebrow: "YOUR NEXT CHAPTER",
    title: "Find Your\nNext Great Read",
    description:
      "Discover stories that stay with you long after the last page.",
    button: "Explore Books",
    link: "/books",
  },
  {
    image: hero3,
    eyebrow: "SPECIAL OFFERS",
    title: "More Stories,\nBetter Prices",
    description: "Find your next favourite book at a price you'll love.",
    button: "Explore Offers",
    link: "/offers",
  },
];

const Home = () => {
  const navigate = useNavigate();

  const [activeSlide, setActiveSlide] = useState(0);
  const [bestsellers, setBestsellers] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quickViewBook, setQuickViewBook] = useState(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("wishlist")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const loadHomeBooks = async () => {
      try {
        setLoading(true);
        setError("");

        const [bestsellerResponse, productResponse] = await Promise.all([
          getBestsellers(),
          getProducts(),
        ]);

        const bestProducts = bestsellerResponse.products || [];
        const allProducts =
          productResponse.products ||
          productResponse.data?.products ||
          (Array.isArray(productResponse) ? productResponse : []);

        setBestsellers(bestProducts.slice(0, 5));

        setOffers(
          allProducts
            .filter(
              (book) =>
                book.isActive !== false &&
                book.isDeleted !== true &&
                Number(book.discount || 0) > 0,
            )
            .sort((a, b) => Number(b.discount || 0) - Number(a.discount || 0))
            .slice(0, 5),
        );
      } catch (err) {
        console.error("Home page books error:", err);
        setError("Unable to load books. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadHomeBooks();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const previousSlide = () => {
    setActiveSlide(
      (current) => (current - 1 + heroSlides.length) % heroSlides.length,
    );
  };

  const nextSlide = () => {
    setActiveSlide((current) => (current + 1) % heroSlides.length);
  };
  const API_ORIGIN = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
  ).replace(/\/api\/?$/, "");
  const getImage = (book) => {
    const image = book.images?.[0] || book.image;

    if (!image) return "";

    if (
      image.startsWith("http://localhost:5000") ||
      image.startsWith("http://127.0.0.1:5000")
    ) {
      return image.replace(
        /^http:\/\/(localhost|127\.0\.0\.1):5000/,
        API_ORIGIN,
      );
    }

    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }

    return `${API_ORIGIN}${image.startsWith("/") ? "" : "/"}${image}`;
  };
  const getId = (book) => book._id || book.id;

  const getDiscountedPrice = (book) =>
    Number(book.price || 0) * (1 - Number(book.discount || 0) / 100);
  const toggleWishlist = (book) => {
    const id = getId(book);

    const updated = wishlist.some(
      (item) => String(item.id || item._id) === String(id),
    )
      ? wishlist.filter((item) => String(item.id || item._id) !== String(id))
      : [
          ...wishlist,
          {
            ...book,
            id,
            image: getImage(book),
            price: getDiscountedPrice(book),
            stockQuantity: Number(book.stockQuantity ?? book.stock ?? 0),
            isAvailable:
              book.isActive !== false &&
              book.isDeleted !== true &&
              Number(book.stockQuantity ?? book.stock ?? 0) > 0,
          },
        ];

    setWishlist(updated);
    localStorage.setItem("wishlist", JSON.stringify(updated));
  };
  const isWishlisted = (book) =>
    wishlist.some(
      (item) => String(item._id || item.id) === String(getId(book)),
    );
  const handleAddToCart = (book) => {
    const id = getId(book);
    const stock = Number(book.stockQuantity ?? book.stock ?? 0);

    if (book.isActive === false || book.isDeleted === true || stock <= 0) {
      return;
    }

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");

    const existingItem = cart.find(
      (item) => String(item.id || item._id) === String(id),
    );

    const currentQuantity = existingItem?.quantity || 0;

    if (currentQuantity >= 5 || currentQuantity >= stock) {
      return;
    }

    let updatedCart;

    if (existingItem) {
      updatedCart = cart.map((item) =>
        String(item.id || item._id) === String(id)
          ? { ...item, quantity: currentQuantity + 1 }
          : item,
      );
    } else {
      updatedCart = [
        ...cart,
        {
          ...book,
          id,
          image: getImage(book),
          price: getDiscountedPrice(book),
          stock,
          isAvailable: true,
          quantity: 1,
        },
      ];
    }

    localStorage.setItem("cart", JSON.stringify(updatedCart));

    const updatedWishlist = wishlist.filter(
      (item) => String(item.id || item._id) !== String(id),
    );

    setWishlist(updatedWishlist);
    localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));

    setAddedToCart(true);
  };

  const slide = heroSlides[activeSlide];

  const renderBookCard = (book, index, isOffer = false) => {
    const id = getId(book);
    const discount = Number(book.discount || 0);
    const stock = Number(book.stockQuantity ?? book.stock ?? 0);

    const outOfStock =
      book.isActive === false || book.isDeleted === true || stock <= 0;

    return (
      <article
        className={`home-book-card ${outOfStock ? "out-of-stock" : ""}`}
        key={id || index}
      >
        <div
          className="home-book-image"
          onClick={() => navigate(`/books/${id}`)}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter") navigate(`/books/${id}`);
          }}
        >
          {outOfStock && (
            <span className="home-out-of-stock-badge">OUT OF STOCK</span>
          )}
          {!isOffer && (
            <span className="home-bestseller-badge">BESTSELLER</span>
          )}
          {isOffer && discount > 0 && (
            <span className="home-discount-badge">{discount}% OFF</span>
          )}

          <button
            type="button"
            className={`home-wishlist ${isWishlisted(book) ? "active" : ""}`}
            aria-label="Toggle wishlist"
            onClick={(event) => {
              event.stopPropagation();
              toggleWishlist(book);
            }}
          >
            <Heart
              size={19}
              fill={isWishlisted(book) ? "currentColor" : "none"}
            />
          </button>

          {getImage(book) ? (
            <img src={getImage(book)} alt={book.title} />
          ) : (
            <div className="home-no-image">Booksy</div>
          )}
        </div>

        <div className="home-book-details">
          <h3 title={book.title}>{book.title}</h3>
          <p className="home-book-author">{book.author}</p>

          <div className="home-book-rating">
            <span className="home-stars">★★★★★</span>
            <span>
              {Number(book.rating || 0) > 0
                ? Number(book.rating).toFixed(1)
                : "No rating"}
            </span>
          </div>

          <div className="home-book-bottom">
            <div className="home-book-price">
              <strong>₹{getDiscountedPrice(book).toFixed(0)}</strong>

              {isOffer && discount > 0 && (
                <del>₹{Number(book.price).toFixed(0)}</del>
              )}
            </div>

            <button
              className="home-quick-view"
              onClick={() => {
                setQuickViewBook(book);
                setAddedToCart(false);
              }}
            >
              Quick View
            </button>
          </div>
        </div>
      </article>
    );
  };
  return (
    <>
      <HomeNavbar />

      <main className="booksy-home">
        {/* HERO CAROUSEL */}
        <section className="home-hero">
          <img
            className="home-hero-image"
            src={slide.image}
            alt="Booksy featured books"
          />

          <div className="home-hero-shade" />

          <div className="home-hero-content" key={activeSlide}>
            <span>{slide.eyebrow}</span>
            <h1>
              {slide.title.split("\n").map((line, index) => (
                <span key={index}>
                  {line}
                  {index === 0 && <br />}
                </span>
              ))}
            </h1>
            <p>{slide.description}</p>

            <button onClick={() => navigate(slide.link)}>
              {slide.button} <span>→</span>
            </button>
          </div>

          <button
            className="home-hero-arrow home-hero-prev"
            onClick={previousSlide}
            aria-label="Previous banner"
          >
            <ChevronLeft />
          </button>

          <button
            className="home-hero-arrow home-hero-next"
            onClick={nextSlide}
            aria-label="Next banner"
          >
            <ChevronRight />
          </button>

          <div className="home-hero-dots">
            {heroSlides.map((item, index) => (
              <button
                key={item.image}
                className={activeSlide === index ? "active" : ""}
                onClick={() => setActiveSlide(index)}
                aria-label={`Show banner ${index + 1}`}
              />
            ))}
          </div>
        </section>

        {/* ================= CATEGORIES ================= */}
        <section className="categories-section" id="categories">
          <div className="section-container">
            <p className="eyebrow section-eyebrow">
              CATEGORIES <span className="eyebrow-line" />
            </p>
            <h2 className="section-heading">Browse Our Categories</h2>
            <CategoryStrip />
          </div>
        </section>
        {/* BESTSELLERS */}
        <section className="home-section">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow">READ WHAT'S TRENDING</span>
              <h2>Bestseller Books</h2>
              <p>Stories everyone's talking about right now.</p>
            </div>

            <button
              className="home-view-all"
              onClick={() => navigate("/bestsellers")}
            >
              View All <span>→</span>
            </button>
          </div>

          {loading ? (
            <p className="home-message">Loading books...</p>
          ) : bestsellers.length ? (
            <div className="home-books-grid">
              {bestsellers.map((book, index) => renderBookCard(book, index))}
            </div>
          ) : (
            <p className="home-message">
              {error || "No bestseller books are available yet."}
            </p>
          )}
        </section>

        {/* OFFERS IMAGE BANNER */}
        <section className="home-offers-banner">
          <img src={offersBanner} alt="Booksy special offers" />
          <div className="home-offers-banner-content">
            <span>SPECIAL OFFERS</span>
            <h2>Books You'll Love for Less</h2>
            <p>Explore handpicked titles at special prices.</p>
            <button onClick={() => navigate("/offers")}>
              Explore Offers <span>→</span>
            </button>
          </div>
        </section>

        {/* SPECIAL OFFER BOOKS */}
        <section className="home-section home-offers-section">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow">EXCLUSIVE DISCOUNTS</span>
              <h2>Special Offer Books</h2>
              <p>Great stories, even better prices.</p>
            </div>

            <button
              className="home-view-all"
              onClick={() => navigate("/offers")}
            >
              View All <span>→</span>
            </button>
          </div>

          {loading ? (
            <p className="home-message">Loading offers...</p>
          ) : offers.length ? (
            <div className="home-books-grid">
              {offers.map((book, index) => renderBookCard(book, index, true))}
            </div>
          ) : (
            <p className="home-message">
              No discounted books are available right now.
            </p>
          )}
        </section>
      </main>

      {/* QUICK VIEW MODAL */}

      {/* QUICK VIEW MODAL */}
      {quickViewBook && (
        <div
          className="quick-view-overlay"
          onClick={() => setQuickViewBook(null)}
        >
          <div
            className="quick-view-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="close-quick-view"
              onClick={() => setQuickViewBook(null)}
            >
              ×
            </button>

            <div className="quick-view-image">
              <img src={getImage(quickViewBook)} alt={quickViewBook.title} />
            </div>

            <div className="quick-view-content">
              {Number(
                quickViewBook.stockQuantity ?? quickViewBook.stock ?? 0,
              ) <= 0 ? (
                <span className="home-out-of-stock-badge quick-stock-badge">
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
                  {Number(
                    quickViewBook.averageRating || quickViewBook.rating || 0,
                  ).toFixed(1)}{" "}
                  ({quickViewBook.totalReviews || quickViewBook.reviews || 0}{" "}
                  Reviews)
                </small>
              </div>

              <div className="quick-price">
                ₹{getDiscountedPrice(quickViewBook).toFixed(0)}
              </div>

              <p className="quick-description">{quickViewBook.description}</p>

              <div className="quick-view-actions">
                <button
                  className="quick-add-cart-button"
                  onClick={() => handleAddToCart(quickViewBook)}
                  disabled={
                    quickViewBook.isActive === false ||
                    quickViewBook.isDeleted === true ||
                    Number(
                      quickViewBook.stockQuantity ?? quickViewBook.stock ?? 0,
                    ) <= 0
                  }
                >
                  {Number(
                    quickViewBook.stockQuantity ?? quickViewBook.stock ?? 0,
                  ) <= 0
                    ? "Out of Stock"
                    : addedToCart
                      ? "Product Added to Cart"
                      : "Add to Cart"}
                </button>

                <button
                  className={
                    isWishlisted(quickViewBook)
                      ? "quick-wishlist-button active"
                      : "quick-wishlist-button"
                  }
                  onClick={() => toggleWishlist(quickViewBook)}
                >
                  <Heart
                    size={21}
                    fill={isWishlisted(quickViewBook) ? "currentColor" : "none"}
                  />
                </button>
              </div>

              <button
                className="view-details-button"
                onClick={() => {
                  const id = getId(quickViewBook);
                  setQuickViewBook(null);
                  navigate(`/books/${id}`);
                }}
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default Home;
