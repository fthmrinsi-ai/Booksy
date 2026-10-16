
import { Link } from "react-router-dom";
import "../../pages/Auth/auth.css";


const AuthLayout = ({
  children,
  imageTitle,
  imageItalic,
  quote,
  author,
  imageLabel,
}) => {
  return (
    <div className="auth-page">

      {/* TOP HEADER */}
      <header className="auth-header">
        <Link to="/" className="auth-logo">
          <img src="/src/assets/logo/booksy-logo.png" alt="Booksy" />
        </Link>

        <div className="help-link">
          <span className="help-icon">?</span>
          Need Help?
        </div>
      </header>

      {/* AUTH CARD */}
      <main className="auth-main">
        <div className="auth-card">

          {/* LEFT IMAGE */}
          <div className="auth-image">

            <img
              src="/src/assets/authe/auth-books.png"
              alt="Booksy library"
            />

            <div className="auth-image-overlay"></div>

            <div className="auth-image-content">

              {imageLabel && (
                <span className="auth-image-label">
                  {imageLabel}
                </span>
              )}

              <h1>
                {imageTitle}
                {imageItalic && (
                  <>
                    <br />
                    <em>{imageItalic}</em>
                  </>
                )}
              </h1>

              <div className="auth-quote-line"></div>

              <p className="auth-quote">
                "{quote}"
              </p>

              <span className="auth-author">
                — {author}
              </span>

            </div>
          </div>

          {/* RIGHT CONTENT */}

          
          <div className="auth-content">
            {children}
          </div>

        </div>
      </main>

      {/* FOOTER */}
      <footer className="auth-footer">
        © 2024 Booksy. Crafted for the literary soul.
      </footer>

    </div>
  );
};

export default AuthLayout;