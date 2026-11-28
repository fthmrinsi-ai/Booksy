import { useEffect, useState } from "react";
import {
  FiHeart,
  FiShoppingCart,
  FiX,
  FiTrash2,
  FiBookOpen,
  FiArrowRight,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import ProfileSidebar from "../../components/Sidebar/Sidebar";
import "./Wishlist.css";

const Wishlist = () => {
  const navigate = useNavigate();

  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    try {
      const savedWishlist = JSON.parse(
        localStorage.getItem("wishlist") || "[]",
      );

      setWishlist(Array.isArray(savedWishlist) ? savedWishlist : []);
    } catch (error) {
      console.error("Unable to load wishlist:", error);
      setWishlist([]);
    }
  }, []);

  const saveWishlist = (updatedWishlist) => {
    setWishlist(updatedWishlist);

    localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));
  };

  const removeFromWishlist = (id) => {
    const updatedWishlist = wishlist.filter(
      (book) => String(book.id) !== String(id),
    );

    saveWishlist(updatedWishlist);
  };

  const handleBookClick = (book) => {
    navigate(`/books/${book.id}`);
  };
  const addToCart = (book) => {
    if (isOutOfStock(book)) return;

    try {
      const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const cart = Array.isArray(savedCart) ? savedCart : [];

      const existingIndex = cart.findIndex(
        (item) => String(item.id) === String(book.id),
      );

      let updatedCart;

      if (existingIndex >= 0) {
        updatedCart = cart;
      } else {
        updatedCart = [
          ...cart,
          {
            ...book,
            quantity: 1,
          },
        ];
      }

      localStorage.setItem("cart", JSON.stringify(updatedCart));

      const updatedWishlist = wishlist.filter(
        (item) => String(item.id) !== String(book.id),
      );

      saveWishlist(updatedWishlist);
    } catch (error) {
      console.error("Unable to add book to cart:", error);
    }
  };
  const moveAllToCart = () => {
    if (wishlist.length === 0) return;

    try {
      const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const cart = Array.isArray(savedCart) ? savedCart : [];

      const availableBooks = wishlist.filter((book) => !isOutOfStock(book));

      if (availableBooks.length === 0) return;

      const cartIds = new Set(cart.map((item) => String(item.id)));

      const newCartItems = availableBooks
        .filter((book) => !cartIds.has(String(book.id)))
        .map((book) => ({
          ...book,
          quantity: 1,
        }));

      const updatedCart = [...cart, ...newCartItems];

      localStorage.setItem("cart", JSON.stringify(updatedCart));

      const remainingWishlist = wishlist.filter((book) => isOutOfStock(book));

      saveWishlist(remainingWishlist);
    } catch (error) {
      console.error("Unable to move wishlist to cart:", error);
    }
  };
  const emptyWishlist = () => {
    saveWishlist([]);
  };
  const isOutOfStock = (book) => {
    const stock = book.stockQuantity ?? book.stock;

    return (
      book.isAvailable === false || (stock !== undefined && Number(stock) <= 0)
    );
  };
  return (
    <div className="wishlist-page">
      <HomeNavbar />

      <section className="wishlist-hero">
        <div className="wishlist-hero-image" />

        <div className="wishlist-hero-content">
          <span className="wishlist-eyebrow">YOUR PERSONAL COLLECTION</span>

          <h1>
            Books to
            <br />
            fall in love with.
          </h1>

          <div className="wishlist-ornament" aria-hidden="true">
            <span />
            <b>❧</b>
            <span />
          </div>

          <p>
            Keep your favourite stories close and save the books you cannot wait
            to read.
          </p>
        </div>
      </section>

      <main className="wishlist-container">
        <ProfileSidebar activeItem="wishlist" />

        <section className="wishlist-content">
          <div className="wishlist-heading">
            <div>
              <span className="wishlist-section-label">
                YOUR SAVED COLLECTION
              </span>

              <h1>My Wishlist</h1>

              <p>
                {wishlist.length} {wishlist.length === 1 ? "book" : "books"}{" "}
                saved for later
              </p>
            </div>

            {wishlist.length > 0 && (
              <div className="wishlist-heading-icon">
                <FiHeart size={25} />
              </div>
            )}
          </div>

          {wishlist.length > 0 && (
            <div className="wishlist-toolbar">
              <span className="wishlist-toolbar-count">
                <FiBookOpen size={15} />
                {wishlist.length} {wishlist.length === 1 ? "item" : "items"}
              </span>

              <div className="wishlist-toolbar-actions">
                <button
                  type="button"
                  className="wishlist-move-all"
                  onClick={moveAllToCart}
                >
                  <FiShoppingCart size={15} />
                  Move All to Cart
                </button>

                <button
                  type="button"
                  className="wishlist-empty-btn"
                  onClick={emptyWishlist}
                >
                  <FiTrash2 size={14} />
                  Empty Wishlist
                </button>
              </div>
            </div>
          )}

          {wishlist.length === 0 ? (
            <div className="empty-wishlist">
              <div className="empty-wishlist-icon">
                <FiHeart size={37} />
              </div>

              <span className="wishlist-section-label">
                A STORY WAITING FOR YOU
              </span>

              <h2>Your wishlist is empty</h2>

              <p>
                Every great reading journey starts with a book that catches your
                heart. Explore our collection and save your favourites here.
              </p>

              <button type="button" onClick={() => navigate("/books")}>
                Browse Books
                <FiArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div className="wishlist-grid">
              {wishlist.map((book) => {
                const outOfStock = isOutOfStock(book);

                return (
                  <article
                    className={`wishlist-card ${outOfStock ? "out-of-stock" : ""}`}
                    key={book.id}
                  >
                    <div className="wishlist-book-image">
                      {outOfStock && (
                        <span className="wishlist-stock-badge">
                          OUT OF STOCK
                        </span>
                      )}

                      <button
                        type="button"
                        className="wishlist-remove"
                        aria-label={`Remove ${book.title} from wishlist`}
                        title="Remove from wishlist"
                        onClick={() => removeFromWishlist(book.id)}
                      >
                        <FiX size={16} />
                      </button>

                      {book.image ? (
                        <img
                          src={book.image}
                          alt={book.title || "Book cover"}
                          onClick={() => handleBookClick(book)}
                        />
                      ) : (
                        <button
                          type="button"
                          className="wishlist-no-image"
                          onClick={() => handleBookClick(book)}
                          aria-label={`View ${book.title || "book"}`}
                        >
                          <FiBookOpen size={42} />
                          <span>Booksy</span>
                        </button>
                      )}
                    </div>

                    <div className="wishlist-book-info">
                      <button
                        type="button"
                        className="wishlist-book-title"
                        onClick={() => handleBookClick(book)}
                      >
                        {book.title || "Untitled Book"}
                      </button>

                      <p className="wishlist-author">
                        {book.author || "Booksy collection"}
                      </p>

                      <div className="wishlist-price">
                        ₹
                        {Number(book.price || 0).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>

                      <button
                        type="button"
                        className={`wishlist-cart-btn ${
                          outOfStock ? "wishlist-cart-disabled" : ""
                        }`}
                        onClick={() => addToCart(book)}
                        disabled={outOfStock}
                      >
                        {outOfStock ? (
                          "Out of Stock"
                        ) : (
                          <>
                            <FiShoppingCart size={15} />
                            Add to Cart
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {wishlist.length > 0 && (
            <div className="wishlist-bottom-note">
              <FiHeart size={15} />
              <p>A little collection of stories picked just for you.</p>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Wishlist;
