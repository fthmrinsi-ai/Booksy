
import { Link } from "react-router-dom";
import {
  FaInstagram,
  FaFacebookF,
  FaTwitter,
} from "react-icons/fa";

import logo from "../../../assets/logo/booksy-logo.png";

import "./Footer.css";

function Footer() {
  return (
    <footer className="booksy-footer">

      <div className="booksy-footer-container">

        {/* BRAND */}
        <div className="booksy-footer-brand">

          <Link to="/home">
            <img
              src={logo}
              alt="Booksy"
            />
          </Link>

          <p>
            Your one-stop destination for all your
            book needs. Discover classics,
            contemporary bestsellers, and
            timeless reads curated with care.
          </p>

          <div className="booksy-social-icons">

            <a href="#" aria-label="Instagram">
              <FaInstagram />
            </a>

            <a href="#" aria-label="Facebook">
              <FaFacebookF />
            </a>

            <a href="#" aria-label="Twitter">
              <FaTwitter />
            </a>

          </div>

        </div>


        {/* SHOP */}
        <div className="booksy-footer-column">

          <h4>SHOP</h4>

          <Link to="/books">
            Books
          </Link>

          <Link to="/categories">
            Categories
          </Link>

          <Link to="/new-arrivals">
            New Arrivals
          </Link>

          <Link to="/bestsellers">
            Best Sellers
          </Link>

          <Link to="/offers">
            Offers
          </Link>

        </div>


        {/* CUSTOMER SERVICE */}
        <div className="booksy-footer-column">

          <h4>CUSTOMER SERVICE</h4>

          <Link to="/contact">
            Contact
          </Link>

          <Link to="/track-order">
            Track Order
          </Link>

          <Link to="/shipping">
            Shipping
          </Link>

          <Link to="/returns">
            Return
          </Link>

          <Link to="/faq">
            FAQ
          </Link>

        </div>


        {/* MY ACCOUNT */}
        <div className="booksy-footer-column">

          <h4>MY ACCOUNT</h4>

          <Link to="/profile">
            Profile
          </Link>

          <Link to="/orders">
            Orders
          </Link>

          <Link to="/wishlist">
            Wishlist
          </Link>

          <Link to="/addresses">
            Addresses
          </Link>

          <Link to="/">
            Logout
          </Link>

        </div>

      </div>


      {/* FOOTER BOTTOM */}

      <div className="booksy-footer-bottom">

        <p>
          © 2024 Booksy. All rights reserved.
        </p>

        <div>

          <Link to="/privacy">
            Privacy Policy
          </Link>

          <Link to="/terms">
            Terms of Service
          </Link>

        </div>

      </div>

    </footer>
  );
}

export default Footer;