
import { Link } from "react-router-dom";
import "./Home.css";

// Service images
import homeImage from "../assets/Home Service.jpeg";
import tutoringImage from "../assets/Tutoring.jpeg";
import mechanicsImage from "../assets/Mechanics.jpeg";
import cleaningImage from "../assets/Cleaning.jpeg.jfif";

function Home() {
  const services = [
    {
      name: "Home Services",
      image: homeImage,
      description: "Reliable help for your home.",
    },
    {
      name: "Tutoring",
      image: tutoringImage,
      description: "Find experienced tutors.",
    },
    {
      name: "Mechanics",
      image: mechanicsImage,
      description: "Trusted vehicle professionals.",
    },
    {
      name: "Cleaning",
      image: cleaningImage,
      description: "Professional cleaning services.",
    },
  ];

  return (
    <main className="home-page">

      {/* HERO SECTION */}
      <section className="home-hero">
        <div className="home-hero-content">

          <div className="home-copy">
            <span className="home-eyebrow">
              YOUR TRUSTED LOCAL MARKETPLACE
            </span>

            <h1>
              Find the Right Help.
              <span> Right Around You.</span>
            </h1>

            <p className="home-description">
              Connect with trusted service professionals across
              The Gambia. Discover the help you need, all in one place.
            </p>

            <div className="home-actions">
              <Link to="/services" className="home-primary-button">
                Explore Services
              </Link>

              <Link to="/register" className="home-secondary-link">
                Join NALA SERVICE
              </Link>
            </div>

            <p className="home-trust-note">
              Connecting You to Trusted Services.
            </p>
          </div>

          <div className="home-hero-side">
            <div className="hero-side-content">
              <span className="hero-side-label">
                NALA SERVICE
              </span>

              <h2>
                Local services. Trusted professionals.
              </h2>

              <p>
                Find the right people to help with everyday needs.
              </p>

              <Link to="/services" className="hero-side-link">
                Discover Services
              </Link>
            </div>

            <div className="hero-decoration" aria-hidden="true">
              <span className="decoration-circle circle-one"></span>
              <span className="decoration-circle circle-two"></span>
              <span className="decoration-circle circle-three"></span>
            </div>
          </div>

        </div>
      </section>

      {/* POPULAR SERVICES */}
      <section className="home-categories-section">

        <div className="home-section-heading">
          <div>
            <span className="section-eyebrow">
              EXPLORE WHAT YOU NEED
            </span>

            <h2>Popular Services</h2>

            <p>
              Explore popular services and find trusted
              professionals ready to help.
            </p>
          </div>

          <Link to="/services" className="view-all-link">
            View All Services
          </Link>
        </div>

        <div className="home-categories">
          {services.map((service) => (
            <Link
              to="/services"
              className="home-category-card"
              key={service.name}
            >
              <div className="category-image-wrapper">
                <img
                  src={service.image}
                  alt={service.name}
                  loading="lazy"
                />
              </div>

              <div className="home-category-info">
                <h3>{service.name}</h3>

                <p>{service.description}</p>

                <span className="category-explore">
                  View Service
                </span>
              </div>
            </Link>
          ))}
        </div>

      </section>

      {/* CALL TO ACTION */}
      <section className="home-bottom-section">
        <div className="home-bottom-card">

          <div className="bottom-card-content">
            <span className="bottom-card-label">
              NEED PROFESSIONAL HELP?
            </span>

            <h2>
              Find the right professional today.
            </h2>

            <p>
              Explore available services and connect with
              professionals across The Gambia.
            </p>
          </div>

          <Link to="/services" className="bottom-card-link">
            Get Started
          </Link>

        </div>
      </section>

    </main>
  );
}

export default Home;
