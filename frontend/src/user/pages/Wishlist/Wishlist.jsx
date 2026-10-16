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

  // Load saved wishlist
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

  // Save wishlist to localStorage
  const saveWishlist = (updatedWishlist) => {
    setWishlist(updatedWishlist);

    localStorage.setItem("wishlist", JSON.stringify(updatedWishlist));
  };

  // Remove a single book
  const removeFromWishlist = (id) => {
    const updatedWishlist = wishlist.filter(
      (book) => String(book.id) !== String(id),
    );

    saveWishlist(updatedWishlist);
  };

  // Open book details
  const handleBookClick = (book) => {
    navigate(`/books/${book.id}`);
  };

  // Add one book to cart and remove it from wishlist
  const addToCart = (book) => {
    try {
      const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");

      const cart = Array.isArray(savedCart) ? savedCart : [];

      const existingIndex = cart.findIndex(
        (item) => String(item.id) === String(book.id),
      );

      let updatedCart;

      if (existingIndex >= 0) {
        // Keep the existing cart quantity unchanged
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

  // Move all wishlist books to cart
  const moveAllToCart = () => {
    if (wishlist.length === 0) return;

    try {
      const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");

      const cart = Array.isArray(savedCart) ? savedCart : [];

      const cartIds = new Set(cart.map((item) => String(item.id)));

      const newCartItems = wishlist
        .filter((book) => !cartIds.has(String(book.id)))
        .map((book) => ({
          ...book,
          quantity: 1,
        }));

      const updatedCart = [...cart, ...newCartItems];

      localStorage.setItem("cart", JSON.stringify(updatedCart));

      saveWishlist([]);
    } catch (error) {
      console.error("Unable to move wishlist to cart:", error);
    }
  };

  // Empty the wishlist
  const emptyWishlist = () => {
    saveWishlist([]);
  };

  return (
    <div className="wishlist-page">
      <HomeNavbar />

      {/* HERO BANNER */}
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

      {/* MAIN LAYOUT */}
      <main className="wishlist-container">
        {/* SIDEBAR */}
        <ProfileSidebar activeItem="wishlist" />

        {/* WISHLIST CONTENT */}
        <section className="wishlist-content">
          {/* PAGE HEADING */}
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

          {/* WISHLIST ACTIONS */}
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

          {/* EMPTY WISHLIST */}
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
            /* BOOK GRID */
            <div className="wishlist-grid">
              {wishlist.map((book) => (
                <article className="wishlist-card" key={book.id}>
                  {/* BOOK COVER */}
                  <div className="wishlist-book-image">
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

                  {/* BOOK INFORMATION */}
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
                      className="wishlist-cart-btn"
                      onClick={() => addToCart(book)}
                    >
                      <FiShoppingCart size={15} />
                      Add to Cart
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* FOOTER NOTE */}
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
