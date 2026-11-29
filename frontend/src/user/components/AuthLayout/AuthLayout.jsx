import { Link } from "react-router-dom";
import "../../pages/Auth/auth.css";

import logo from "../../../assets/logo/booksy-logo.png";
import authBooks from "../../../assets/authe/auth-books.png";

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
      <header className="auth-header">
        <Link to="/" className="auth-logo">
          <img src={logo} alt="Booksy" />
        </Link>

        <div className="help-link">
          <span className="help-icon">?</span>
          Need Help?
        </div>
      </header>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-image">
            <img src={authBooks} alt="Booksy library" />

            <div className="auth-image-overlay"></div>

            <div className="auth-image-content">
              {imageLabel && (
                <span className="auth-image-label">{imageLabel}</span>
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

              <p className="auth-quote">"{quote}"</p>

              <span className="auth-author">— {author}</span>
            </div>
          </div>

          <div className="auth-content">{children}</div>
        </div>
      </main>

      <footer className="auth-footer">
        © 2024 Booksy. Crafted for the literary soul.
      </footer>
    </div>
  );
};

export default AuthLayout;
