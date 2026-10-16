import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProducts } from "../../services/productService";
import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import "./Cart.css";

const MAX_QUANTITY = 5;

const Cart = () => {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [books, setBooks] = useState([]);
  const [message, setMessage] = useState("");

  // LOAD AND VALIDATE CART
  useEffect(() => {
    const loadCart = async () => {
      try {
        const savedCart = JSON.parse(localStorage.getItem("cart")) || [];

        if (savedCart.length === 0) {
          setCartItems([]);
          return;
        }

        const response = await getProducts();
        const products = response.products || [];

        setBooks(products);

        const validCart = savedCart
          .map((cartItem) => {
            const currentBook = products.find(
              (book) => String(book._id || book.id) === String(cartItem.id),
            );

            if (!currentBook) {
              return null;
            }
            const stock = Number(currentBook.stockQuantity ?? 0);
            if (
              currentBook.isActive === false ||
              currentBook.isDeleted === true
            ) {
              return null;
            }
            return {
              ...cartItem,
              ...currentBook,
              id: currentBook._id || currentBook.id,
              quantity: Math.min(
                Math.max(Number(cartItem.quantity) || 1, 1),
                MAX_QUANTITY,
                stock,
              ),
            };
          })
          .filter(Boolean);

        localStorage.setItem("cart", JSON.stringify(validCart));
        setCartItems(validCart);
      } catch (error) {
        console.error("Load cart error:", error);

        const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
        setCartItems(savedCart);
      }
    };

    loadCart();
  }, []);
  // SAVE CART

  const saveCart = (updatedCart) => {
    localStorage.setItem("cart", JSON.stringify(updatedCart));

    setCartItems(updatedCart);
  };

  // GET STOCK
  const getStock = (item) => {
    return item.stockQuantity !== undefined ? Number(item.stockQuantity) : 0;
  };
  // SHOW MESSAGE

  const showMessage = (text) => {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 2500);
  };

  // INCREASE QUANTITY

  const increaseQuantity = (id) => {
    const item = cartItems.find((cartItem) => cartItem.id === id);

    if (!item) return;

    const stock = getStock(item);

    // Out of stock
    if (stock <= 0) {
      showMessage(`${item.title} is out of stock.`);
      return;
    }

    // Maximum cart quantity
    if (item.quantity >= MAX_QUANTITY) {
      showMessage(`Maximum ${MAX_QUANTITY} copies allowed for one book.`);
      return;
    }

    // Stock limit
    if (item.quantity >= stock) {
      showMessage(`Only ${stock} copies of "${item.title}" are available.`);
      return;
    }

    const updatedCart = cartItems.map((cartItem) => {
      if (cartItem.id === id) {
        return {
          ...cartItem,
          quantity: cartItem.quantity + 1,
        };
      }

      return cartItem;
    });

    saveCart(updatedCart);
  };

  // DECREASE QUANTITY

  const decreaseQuantity = (id) => {
    const updatedCart = cartItems.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          quantity: Math.max(1, item.quantity - 1),
        };
      }

      return item;
    });

    saveCart(updatedCart);
  };

  // REMOVE PRODUCT

  const removeItem = (id) => {
    const updatedCart = cartItems.filter((item) => item.id !== id);

    saveCart(updatedCart);
  };

  // SAVE FOR LATER

  const saveForLater = (item) => {
    const savedItems = JSON.parse(localStorage.getItem("savedForLater")) || [];

    const alreadySaved = savedItems.some(
      (savedItem) => savedItem.id === item.id,
    );

    if (!alreadySaved) {
      savedItems.push(item);

      localStorage.setItem("savedForLater", JSON.stringify(savedItems));
    }

    removeItem(item.id);

    showMessage(`"${item.title}" saved for later.`);
  };

  // CONTINUE SHOPPING

  const handleContinueShopping = () => {
    navigate("/books");
  };

  // BOOK DETAILS

  const openBookDetails = (id) => {
    navigate(`/books/${id}`);
  };

  // CHECK CART VALIDITY
  const hasInvalidItems = cartItems.some((item) => {
    const currentBook = books.find(
      (book) => String(book._id || book.id) === String(item.id),
    );

    if (!currentBook) {
      return true;
    }

    if (currentBook.isActive === false || currentBook.isDeleted === true) {
      return true;
    }

    const stock = Number(currentBook.stockQuantity ?? 0);

    return stock <= 0 || Number(item.quantity) > stock;
  });
  // CHECK OUT OF STOCK
  const hasOutOfStockItems = cartItems.some((item) => {
    const currentBook = books.find(
      (book) => String(book._id || book.id) === String(item.id),
    );

    if (!currentBook) {
      return true;
    }

    const stock = Number(currentBook.stockQuantity ?? 0);

    return (
      currentBook.isActive === false ||
      currentBook.isDeleted === true ||
      stock <= 0
    );
  });
  // SUBTOTAL

  const subtotal = cartItems.reduce((total, item) => {
    return total + Number(item.price) * Number(item.quantity);
  }, 0);

  // SHIPPING

  const shipping = subtotal === 0 ? 0 : subtotal >= 499 ? 0 : 40;

  const tax = subtotal * 0.05;

  // TOTAL

  const total = subtotal + shipping + tax;

  // CHECKOUT

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      showMessage("Your cart is empty.");
      return;
    }

    if (hasInvalidItems || hasOutOfStockItems) {
      showMessage(
        "Please remove unavailable or out-of-stock books before checkout.",
      );
      return;
    }

    navigate("/checkout");
  };

  return (
    <>
      {/* NAVBAR*/}

      <HomeNavbar />

      <main className="cart-page">
        <div className="cart-container">
          {/*HEADER */}

          <div className="cart-header">
            <h1>Shopping Cart</h1>

            <p>Review your selected books before proceeding.</p>
          </div>

          {/*  MESSage*/}

          {message && <div className="cart-message">{message}</div>}

          {/*EMPTY CART*/}

          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-cart-icon">🛒</div>

              <h2>Your cart is empty</h2>

              <p>Looks like you haven't added any books yet.</p>

              <button onClick={handleContinueShopping}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="cart-layout">
              {/*CART PRODU*/}

              <section className="cart-products">
                {cartItems.map((item) => {
                  const stock = getStock(item);

                  const isOutOfStock = stock <= 0;

                  const isUnavailable = item.isAvailable === false;

                  const quantityLimit = Math.min(stock, MAX_QUANTITY);

                  return (
                    <article
                      className={
                        isOutOfStock || isUnavailable
                          ? "cart-item unavailable"
                          : "cart-item"
                      }
                      key={item.id}
                    >
                      {/* BOOK IMAGE */}

                      <div
                        className="cart-item-image"
                        onClick={() => openBookDetails(item.id)}
                      >
                        <img src={item.image} alt={item.title} />
                      </div>

                      {/* BOOK INFORMATION */}

                      <div className="cart-item-info">
                        <h2 onClick={() => openBookDetails(item.id)}>
                          {item.title}
                        </h2>

                        <p className="cart-author">by {item.author}</p>

                        {/* STOCK */}

                        {isUnavailable ? (
                          <span className="cart-status unavailable-status">
                            Unavailable
                          </span>
                        ) : isOutOfStock ? (
                          <span className="cart-status out-stock-status">
                            Out of Stock
                          </span>
                        ) : (
                          <span className="cart-status in-stock-status">
                            In Stock
                          </span>
                        )}

                        {/* QUANTITY */}

                        <div className="cart-bottom">
                          <div className="quantity-control">
                            <button
                              onClick={() => decreaseQuantity(item.id)}
                              disabled={
                                item.quantity <= 1 ||
                                isOutOfStock ||
                                isUnavailable
                              }
                            >
                              −
                            </button>

                            <span>{item.quantity}</span>

                            <button
                              onClick={() => increaseQuantity(item.id)}
                              disabled={
                                isOutOfStock ||
                                isUnavailable ||
                                item.quantity >= quantityLimit
                              }
                            >
                              +
                            </button>
                          </div>

                          <div className="cart-actions">
                            <button onClick={() => saveForLater(item)}>
                              Save for later
                            </button>

                            <button
                              className="remove-btn"
                              onClick={() => removeItem(item.id)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* PRICE */}

                      <div className="cart-item-price">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </div>
                    </article>
                  );
                })}

                {/* CONTINUE SHOPPING */}

                <button
                  className="continue-shopping"
                  onClick={handleContinueShopping}
                >
                  ← Continue Shopping
                </button>
              </section>

              {/* ORDER SUMMARY*/}

              <aside className="order-summary">
                <h2>Order Summary</h2>
                <div className="summary-row">
                  <span>
                    Subtotal (
                    {cartItems.reduce(
                      (count, item) => count + item.quantity,
                      0,
                    )}{" "}
                    items)
                  </span>

                  <strong>₹{subtotal.toFixed(2)}</strong>
                </div>
                <div className="summary-row">
                  <span>Shipping</span>

                  <strong>
                    {shipping === 0 ? "Free" : `₹${shipping.toFixed(2)}`}
                  </strong>
                </div>
                <div className="summary-row">
                  <span>Estimated Tax</span>

                  <strong>₹{tax.toFixed(2)}</strong>
                </div>
                <div className="summary-divider" />
                <div className="summary-total">
                  <span>Total</span>

                  <strong>₹{total.toFixed(2)}</strong>
                </div>
                <button
                  className="checkout-btn"
                  onClick={handleCheckout}
                  disabled={
                    cartItems.length === 0 ||
                    hasInvalidItems ||
                    hasOutOfStockItems
                  }
                >
                  {hasOutOfStockItems
                    ? "Remove Out-of-Stock Items"
                    : "Proceed to Checkout"}
                </button>

                {hasOutOfStockItems && (
                  <p className="checkout-warning">
                    Remove unavailable or out-of-stock books to continue.
                  </p>
                )}
              </aside>
            </div>
          )}
        </div>
      </main>

      {/* FOOTER*/}

      <Footer />
    </>
  );
};

export default Cart;
