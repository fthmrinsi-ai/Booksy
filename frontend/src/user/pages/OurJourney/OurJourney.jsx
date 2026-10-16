import { useNavigate } from "react-router-dom";
import { BookOpen, Users, Heart } from "lucide-react";

import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";

import heroImage from "../../../assets/journey/journey-hero.jpg";
import year2022 from "../../../assets/journey/journey-2022.jpg";
import year2023 from "../../../assets/journey/journey-2023.jpg";
import year2024 from "../../../assets/journey/journey-2024.jpg";
import year2025 from "../../../assets/journey/journey-2025.jpg";
import closingImage from "../../../assets/journey/journey-closing.jpg";

import "./OurJourney.css";

const milestones = [
  {
    year: "2022",
    title: "The Beginning",
    description:
      "A simple idea sparked after countless conversations about our love for books.",
    image: year2022,
    alt: "Antique books and a teacup",
  },
  {
    year: "2023",
    title: "Taking Shape",
    description:
      "We started building Booksy — carefully curating books and creating a space for readers like us.",
    image: year2023,
    alt: "An open book in warm sunlight",
  },
  {
    year: "2024",
    title: "A Growing Community",
    description:
      "Our community of readers began to grow, bringing together book lovers from different places and backgrounds.",
    image: year2024,
    alt: "A stack of classic books",
  },
  {
    year: "2025",
    title: "Continuing the Journey",
    description:
      "Today, we continue to expand our collection and create better experiences for readers, staying true to our love for books.",
    image: year2025,
    alt: "A vintage library bookshelf",
  },
];

const OurJourney = () => {
  const navigate = useNavigate();

  return (
    <>
      <HomeNavbar />

      <main className="journey-page">
        {/* HERO BANNER */}
        <section
          className="journey-hero"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="journey-hero-overlay" />

          <div className="journey-hero-inner">
            <div className="journey-breadcrumb">
              <button onClick={() => navigate("/home")}>Home</button>
              <span>›</span>
              <button onClick={() => navigate("/about")}>About Us</button>
              <span>›</span>
              <span>Our Journey</span>
            </div>

            <div className="journey-hero-copy">
              <span className="journey-eyebrow">OUR JOURNEY</span>

              <h1>
                A Story
                <br />
                That Started
                <br />
                with a Book
              </h1>

              <div className="journey-ornament">
                <span />
                <span className="journey-ornament-symbol">❧</span>
                <span />
              </div>

              <p>
                From a small idea to a growing community, our journey has always
                been about bringing people closer to the magic of books.
              </p>
            </div>
          </div>
        </section>

        {/* OUR STORY INTRODUCTION */}
        <section className="journey-intro">
          <div className="journey-intro-heading">
            <span className="journey-eyebrow">OUR STORY</span>

            <h2>
              From a Small Idea to a
              <br className="journey-desktop-break" />
              Community of Readers
            </h2>
          </div>

          <p className="journey-intro-description">
            Booksy was founded with a simple idea — to create a space where book
            lovers can easily discover, explore, and own the stories they love.
            What started as a small passion project has grown into a community
            of readers who share the same love for books, learning, and
            beautiful stories.
          </p>
        </section>

        {/* FOUR-STAGE TIMELINE */}
        <section className="journey-timeline">
          <div className="journey-timeline-line" />

          {milestones.map((milestone, index) => (
            <article className="journey-milestone" key={milestone.year}>
              <img
                className="journey-milestone-image"
                src={milestone.image}
                alt={milestone.alt}
                loading="lazy"
              />

              <div className="journey-timeline-dot" />

              <span className="journey-year">{milestone.year}</span>

              <h3>{milestone.title}</h3>

              <p>{milestone.description}</p>
            </article>
          ))}
        </section>

        {/* COMMUNITY SECTION */}
        <section className="journey-community">
          <div className="journey-community-inner">
            <div className="journey-community-copy">
              <span className="journey-eyebrow">OUR COMMUNITY</span>

              <h2>
                More Than
                <br />
                Just a Bookstore
              </h2>

              <div className="journey-ornament">
                <span />
                <span className="journey-ornament-symbol">❧</span>
                <span />
              </div>

              <p>
                Booksy is a community of readers, dreamers, and lifelong
                learners. We believe in the power of stories to inspire, heal,
                entertain, and connect people.
              </p>
            </div>

            <div className="journey-community-stats">
              <div className="journey-community-stat">
                <span className="journey-stat-icon">
                  <BookOpen size={35} strokeWidth={1.4} />
                </span>
                <strong>10K+</strong>
                <span>Books Available</span>
              </div>

              <div className="journey-community-stat">
                <span className="journey-stat-icon">
                  <Users size={35} strokeWidth={1.4} />
                </span>
                <strong>5K+</strong>
                <span>Happy Readers</span>
              </div>

              <div className="journey-community-stat">
                <span className="journey-stat-icon">
                  <Heart size={35} strokeWidth={1.4} />
                </span>
                <strong>4.8/5</strong>
                <span>Customer Rating</span>
              </div>
            </div>
          </div>
        </section>

        {/* CLOSING BANNER */}
        <section
          className="journey-closing"
          style={{ backgroundImage: `url(${closingImage})` }}
        >
          <div className="journey-closing-overlay" />

          <div className="journey-closing-content">
            <h2>Be a Part of Our Story</h2>

            <p>
              Let's keep building a world where books bring people together.
            </p>

            <button onClick={() => navigate("/books")}>
              Explore Books <span>→</span>
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default OurJourney;
