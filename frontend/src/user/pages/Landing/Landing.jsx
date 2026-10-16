import {
  BookOpen,
  Truck,
  ShieldCheck,
  Leaf,
  Users,
  ArrowRight,
} from "lucide-react";

import "./Landing.css";
import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import CategoryStrip from "../../components/CategoryStrip/CategoryStrip";
import heroBg from "../../../assets/landing/landing-books.png";
import purposeBg from "../../../assets/landing/landing-center.jpg";
import bottomBanner from "../../../assets/landing/landing-books.png";

const benefits = [
  {
    icon: BookOpen,
    title: "Carefully Curated",
    description: "Handpicked reads for every kind of reader.",
  },
  {
    icon: Leaf,
    title: "Reading Inspiration",
    description: "Tips, recommendations and stories to brighten your day.",
  },
  {
    icon: Users,
    title: "A Supportive Community",
    description:
      "A space to connect, share, and celebrate your love for books.",
  },
  {
    icon: Truck,
    title: "Reliable & Fast Delivery",
    description: "Safe packaging and quick delivery to your doorstep.",
  },
];

function Landing() {
  return (
    <div className="booksy-landing">
      <HomeNavbar />
      {/* ================= HERO ================= */}
      <section
        className="landing-hero"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        <div className="hero-overlay" />

        <div className="hero-content">
          <p className="eyebrow hero-eyebrow">
            READ <span>•</span> EXPLORE <span>•</span> BELONG
          </p>

          <h1>
            More Than
            <br />
            Just Books
          </h1>

          <p className="hero-description">
            A cozy space for curious minds, lifelong
            <br className="desktop-break" />
            learners, and every kind of reader.
          </p>

          <div className="hero-buttons">
            <a href="/books" className="button button-outline">
              Explore Books <ArrowRight size={17} />
            </a>
            <a href="#purpose" className="button button-outline story-button">
              Our Story
            </a>
          </div>

          <div className="hero-promises">
            <div className="promise">
              <BookOpen />
              <p>
                <strong>Wide Collection</strong>
                <span>for Every Reader</span>
              </p>
            </div>

            <div className="promise">
              <Truck />
              <p>
                <strong>Free Delivery</strong>
                <span>on orders above ₹499</span>
              </p>
            </div>

            <div className="promise">
              <ShieldCheck />
              <p>
                <strong>Secure Payment</strong>
                <span>100% safe checkout</span>
              </p>
            </div>
          </div>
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

      {/* ================= PURPOSE ================= */}
      <section className="purpose-section" id="purpose">
        <div className="purpose-copy">
          <p className="eyebrow section-eyebrow">
            OUR PURPOSE <span className="eyebrow-line" />
          </p>

          <h2>
            A Kinder,
            <br />
            Brighter World
            <br />
            Through Books
          </h2>

          <p className="purpose-description">
            We believe in the power of stories to inspire, educate, and bring
            people closer. Booksy is not just a bookstore — it’s a community
            built on a shared love for reading, learning, and imagination.
          </p>

          <a href="/about" className="button button-green">
            Our Journey <ArrowRight size={17} />
          </a>
        </div>

        <div
          className="purpose-image"
          style={{ backgroundImage: `url(${purposeBg})` }}
          role="img"
          aria-label="A cozy arrangement of books and flowers"
        >
          <div className="quote-card">
            <blockquote>
              “A book
              <br />
              is a dream
              <br />
              you can hold
              <br />
              in your
              <br />
              hands.”
            </blockquote>
            <p>— NEIL GAIMAN</p>
          </div>
        </div>
      </section>

      {/* ================= BENEFITS ================= */}
      <section className="benefits-section">
        <h2>Why Readers Choose Booksy</h2>

        <div className="benefits-grid">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article className="benefit-card" key={benefit.title}>
                <div className="benefit-icon">
                  <Icon strokeWidth={1.5} />
                </div>

                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* ================= BOTTOM BANNER ================= */}
      <section
        className="chapter-banner"
        style={{ backgroundImage: `url(${bottomBanner})` }}
      >
        <div className="banner-overlay" />

        <div className="banner-content">
          <p className="eyebrow">START YOUR NEXT CHAPTER</p>

          <h2>
            Find a Story
            <br />
            That Feels Like Home
          </h2>

          <p>
            From timeless classics to new favorites,
            <br />
            there's a book waiting for you.
          </p>

          <a href="/books" className="button banner-button">
            Explore Books <ArrowRight size={16} />
          </a>
        </div>

        <p className="banner-handwriting">
          Good
          <br />
          Books
          <br />
          Brighter
          <br />
          Days ♡
        </p>
      </section>
      <Footer />
    </div>
  );
}

export default Landing;
