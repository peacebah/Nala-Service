
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api.js";
import "./Services.css";

// Service images
import homeImage from "../assets/Home Service.jpeg";
import tutoringImage from "../assets/Tutoring.jpeg";
import mechanicsImage from "../assets/Mechanics.jpeg";
import cleaningImage from "../assets/Cleaning.jpeg.jfif";
import electricalImage from "../assets/Electrical.jpeg";
import plumbingImage from "../assets/Plumbing.jpeg";
import softwareImage from "../assets/Software Development.jpeg";
import graphicImage from "../assets/Graphic Design.jpeg";
import webImage from "../assets/Web Design.jpeg";
import itImage from "../assets/IT support.jpeg";
import marketingImage from "../assets/Digital Marketing.jpeg";
import photographyImage from "../assets/Photographer.jpeg";
import cateringImage from "../assets/Catering.jpeg";
import beautyImage from "../assets/Beauty and Salon.jpeg";
import barberImage from "../assets/Barber.jpeg";
import tailoringImage from "../assets/Tailoring.jpeg";
import gardeningImage from "../assets/Gardening.jpeg";
import masonImage from "../assets/Mason.jpeg";

// Available services
const categories = [
  { name: "Home Services", image: homeImage, description: "Repairs, maintenance and household assistance." },
  { name: "Tutoring", image: tutoringImage, description: "Academic support and private lessons." },
  { name: "Mechanics", image: mechanicsImage, description: "Vehicle repairs and maintenance services." },
  { name: "Cleaning", image: cleaningImage, description: "Professional home and office cleaning." },
  { name: "Electrical", image: electricalImage, description: "Electrical installation and repair services." },
  { name: "Plumbing", image: plumbingImage, description: "Reliable plumbing and water system repairs." },
  { name: "Software Development", image: softwareImage, description: "Custom software and application development." },
  { name: "Graphic Design", image: graphicImage, description: "Creative designs for brands and businesses." },
  { name: "Web Design", image: webImage, description: "Modern websites for individuals and businesses." },
  { name: "IT Support", image: itImage, description: "Computer troubleshooting and technical support." },
  { name: "Digital Marketing", image: marketingImage, description: "Online promotion and business growth support." },
  { name: "Photography", image: photographyImage, description: "Photography for events and special occasions." },
  { name: "Catering", image: cateringImage, description: "Food preparation and event catering." },
  { name: "Beauty & Salon", image: beautyImage, description: "Beauty treatments and personal care." },
  { name: "Barber", image: barberImage, description: "Professional haircuts and grooming." },
  { name: "Tailoring", image: tailoringImage, description: "Clothing alterations and custom tailoring." },
  { name: "Gardening", image: gardeningImage, description: "Garden care and outdoor maintenance." },
  { name: "Masonry", image: masonImage, description: "Brickwork and building construction services." },
];

// Normalize service names for comparison
function normalizeCategory(value = "") {
  return String(value)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\bservices?\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function Services() {
  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch available provider services
  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/services");

        const data =
          response.data?.services ??
          response.data?.data ??
          response.data;

        const serviceList = Array.isArray(data) ? data : [];

        const availableServices = serviceList.filter(
          (service) =>
            service?._id &&
            service?.provider &&
            service?.isAvailable === true
        );

        setServices(availableServices);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load services. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  // Get services belonging to a selected service type
  const getCategoryServices = (categoryName) => {
    return services.filter(
      (service) =>
        normalizeCategory(service.category) ===
        normalizeCategory(categoryName)
    );
  };

  const selectedServices = useMemo(() => {
    if (!selectedCategory) return [];

    return getCategoryServices(selectedCategory);
  }, [services, selectedCategory]);

  // Search available services
  const filteredServices = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return selectedServices;

    return selectedServices.filter((service) => {
      const providerName =
        typeof service.provider === "object"
          ? service.provider.fullName || ""
          : "";

      return [
        service.serviceName,
        service.description,
        service.location,
        providerName,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search);
    });
  }, [selectedServices, searchTerm]);

  // Open a service type
  const openCategory = (categoryName) => {
    setSelectedCategory(categoryName);
    setSearchTerm("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Return to all services
  const backToCategories = () => {
    setSelectedCategory(null);
    setSearchTerm("");
  };

  return (
    <main className="services-page">

      {/* Page introduction */}
      <header className="services-header">
        <span className="services-eyebrow">NALA SERVICE</span>

        <h1>{selectedCategory || "Our Services"}</h1>

        <p>
          {selectedCategory
            ? `Find trusted professionals offering ${selectedCategory.toLowerCase()} services.`
            : "Discover trusted professionals and quality services across The Gambia."}
        </p>
      </header>

      <section className="categories-section">

        {/* Section heading */}
        <div className="services-section-heading">
          <span className="section-label">
            {selectedCategory
              ? "AVAILABLE PROFESSIONALS"
              : "WHAT WE OFFER"}
          </span>

          <h2>
            {selectedCategory
              ? "Available Services"
              : "Explore Our Services"}
          </h2>

          <p>
            {selectedCategory
              ? `Browse available ${selectedCategory.toLowerCase()} services and find the right professional.`
              : "Choose a service to find the right professional for your needs."}
          </p>

          {selectedCategory && (
            <button
              type="button"
              className="back-categories-btn"
              onClick={backToCategories}
            >
              All Services
            </button>
          )}
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="services-message">
            <div className="services-loader"></div>
            <p>Loading services...</p>
          </div>
        ) : (
          <>
            {/* Service cards */}
            {!selectedCategory ? (
              <div className="categories-grid">
                {categories.map((category) => {
                  const count = getCategoryServices(category.name).length;

                  return (
                    <button
                      type="button"
                      className="category-card"
                      key={category.name}
                      onClick={() => openCategory(category.name)}
                      aria-label={`View ${category.name} services`}
                    >
                      <div className="category-image-wrapper">
                        <img
                          src={category.image}
                          alt={category.name}
                          className="category-image"
                          loading="lazy"
                        />

                        <span className="category-icon" aria-hidden="true">
                          ✦
                        </span>
                      </div>

                      <div className="category-card-content">
                        <h3>{category.name}</h3>

                        <p>{category.description}</p>

                        <span className="category-count">
                          {count} {count === 1 ? "service" : "services"} available
                        </span>

                        <span className="category-explore">
                          View Service
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Selected service results */
              <div className="category-results">

                <div className="selected-category-heading">
                  <div>
                    <h3>{selectedCategory}</h3>
                    <p>
                      {selectedServices.length}{" "}
                      {selectedServices.length === 1 ? "service" : "services"} available
                    </p>
                  </div>
                </div>

                {/* Search services */}
                {selectedServices.length > 0 && (
                  <div className="service-search">
                    <span className="search-icon" aria-hidden="true">
                      ⌕
                    </span>

                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      placeholder="Search by service, provider or location..."
                      aria-label="Search services"
                    />
                  </div>
                )}

                {/* Empty state */}
                {filteredServices.length === 0 ? (
                  <div className="services-empty">
                    <div className="empty-icon" aria-hidden="true">
                      {selectedServices.length === 0 ? "✦" : "⌕"}
                    </div>

                    <h3>
                      {selectedServices.length === 0
                        ? "No services available yet"
                        : "No matching services found"}
                    </h3>

                    <p>
                      {selectedServices.length === 0
                        ? "There are currently no provider listings in this service. Please check again later."
                        : "Try another search term or clear your search."}
                    </p>

                    {selectedServices.length > 0 && (
                      <button
                        type="button"
                        className="empty-back-btn"
                        onClick={() => setSearchTerm("")}
                      >
                        Clear Search
                      </button>
                    )}

                    <button
                      type="button"
                      className="empty-back-btn secondary"
                      onClick={backToCategories}
                    >
                      Browse Other Services
                    </button>
                  </div>
                ) : (
                  /* Provider service listings */
                  <div className="service-listings-grid">
                    {filteredServices.map((service) => {
                      const providerName =
                        typeof service.provider === "object"
                          ? service.provider.fullName || "Service Provider"
                          : "Service Provider";

                      return (
                        <article
                          className="service-listing-card"
                          key={service._id}
                        >
                          <div className="listing-top">
                            <span className="listing-category">
                              {service.category}
                            </span>

                            <span className="listing-available">
                              Available
                            </span>
                          </div>

                          <h3>{service.serviceName}</h3>

                          <p className="listing-description">
                            {service.description}
                          </p>

                          <div className="listing-details">
                            <p>
                              <strong>Provider</strong>
                              <span>{providerName}</span>
                            </p>

                            <p>
                              <strong>Location</strong>
                              <span>{service.location || "Not specified"}</span>
                            </p>

                            <p>
                              <strong>Price</strong>
                              <span>
                                GMD {Number(service.price || 0).toLocaleString()}
                              </span>
                            </p>
                          </div>

                          <Link
                            to={`/book/${service._id}`}
                            className="book-service-btn"
                          >
                            Book This Service
                          </Link>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Error message */}
        {error && (
          <div className="services-error" role="alert">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default Services;
