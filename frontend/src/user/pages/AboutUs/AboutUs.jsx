import { useNavigate } from "react-router-dom";
import { BookOpen, Users, Truck, Heart, Leaf } from "lucide-react";

import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";

import heroImage from "../../../assets/about/hero-about.jpg";
import storyImage from "../../../assets/about/story-books.jpg";
import closingImage from "../../../assets/about/closing-books.jpg";

import "./AboutUs.css";

const AboutUs = () => {
  const navigate = useNavigate();

  const stats = [
    { icon: BookOpen, value: "10K+", label: "Books Available" },
    { icon: Users, value: "5K+", label: "Happy Readers" },
    { icon: Truck, value: "All India", label: "Delivery" },
    { icon: Heart, value: "4.8/5", label: "Customer Rating" },
  ];

  const values = [
    {
      icon: BookOpen,
      title: "Curated Selection",
      description:
        "We handpick books across genres so you can always find something special.",
    },
    {
      icon: Leaf,
      title: "A Reader-First Approach",
      description:
        "Your reading experience matters to us — from easy browsing to reliable delivery.",
    },
    {
      icon: Users,
      title: "A Growing Community",
      description:
        "We’re more than a bookstore — we’re a community of readers who share, recommend, and celebrate books together.",
    },
  ];

  return (
    <>
      <HomeNavbar />

      <main className="about-page">
        {/* HERO */}
        <section
          className="about-hero"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="about-hero-overlay" />

          <div className="about-hero-content">
            <span className="about-eyebrow">ABOUT US</span>

            <h1>
              A Home
              <br />
              for Every Reader
            </h1>

            <div className="about-ornament">
              <span />
              <span className="about-ornament-symbol">❧</span>
              <span />
            </div>

            <p>
              At Booksy, we believe in the magic of books — stories that
              inspire, heal, entertain, and stay with you forever.
            </p>
          </div>
        </section>

        {/* OUR STORY */}
        <section className="about-story section-container">
          <div className="about-story-copy">
            <span className="about-eyebrow">OUR STORY</span>

            <h2>
              From a Love for Books
              <br />
              to a Community
            </h2>

            <p>
              Booksy was founded with a simple idea — to create a space where
              book lovers can easily discover, explore, and own the stories they
              love. What started as a small passion project has grown into a
              community of readers who share the same love for books, learning,
              and beautiful stories.
            </p>

            <button
              className="about-primary-button"
              onClick={() => navigate("/our-journey")}
            >
              Our Journey <span>→</span>
            </button>
          </div>

          <div className="about-story-image">
            <img src={storyImage} alt="Vintage books beside a sunlit window" />
          </div>
        </section>

        {/* STATISTICS */}
        <section className="about-stats section-container">
          {stats.map(({ icon: Icon, value, label }) => (
            <div className="about-stat" key={label}>
              <Icon size={31} strokeWidth={1.5} />
              <h3>{value}</h3>
              <p>{label}</p>
            </div>
          ))}
        </section>

        {/* OUR VALUES */}
        <section className="about-values section-container">
          <div className="about-centered-heading">
            <span className="about-eyebrow">OUR VALUES</span>
            <h2>What We Stand For</h2>
          </div>

          <div className="about-values-grid">
            {values.map(({ icon: Icon, title, description }) => (
              <article className="about-value-card" key={title}>
                <div className="about-value-icon">
                  <Icon size={31} strokeWidth={1.5} />
                </div>

                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* CLOSING BANNER */}
        <section
          className="about-closing"
          style={{ backgroundImage: `url(${closingImage})` }}
        >
          <div className="about-closing-overlay" />

          <div className="about-closing-content">
            <h2>Let’s Keep Reading Together</h2>

            <div className="about-ornament">
              <span />
              <span className="about-ornament-symbol">❧</span>
              <span />
            </div>

            <p>
              Because every reader has a story, and every story finds a home at
              Booksy.
            </p>

            <button
              className="about-light-button"
              onClick={() => navigate("/books")}
            >
              Explore Books <span>→</span>
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default AboutUs;
