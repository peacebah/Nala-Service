
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api.js";
import { useAuth } from "../context/AuthContext";
import "./Booking.css";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Booking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    bookingDate: "",
    bookingTime: "",
    location: "",
    notes: "",
  });

  // Only customers can book services.
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", { replace: true });
      return;
    }

    if (user?.role !== "customer") {
      if (user?.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (user?.role === "provider") {
        navigate("/provider/dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  // Load selected service.
  useEffect(() => {
    let isMounted = true;

    const fetchService = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/services/${id}`);

        const serviceData =
          response.data?.service ||
          response.data?.data ||
          response.data;

        if (!serviceData?._id) {
          throw new Error("The selected service could not be found.");
        }

        if (!isMounted) return;

        setService(serviceData);

        if (serviceData.isAvailable === false) {
          setError("This service is currently unavailable for booking.");
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load service details. Please try again."
          );
          setService(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchService();
    } else {
      setError("No service was selected.");
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!isAuthenticated || user?.role !== "customer") {
      setError("Only customers can book services.");
      return;
    }

    if (!service?._id) {
      setError("Service information is missing.");
      return;
    }

    if (service.isAvailable === false) {
      setError("This service is currently unavailable.");
      return;
    }

    if (!formData.bookingDate || !formData.bookingTime) {
      setError("Please select your preferred booking date and time.");
      return;
    }

    if (formData.bookingDate < getTodayDate()) {
      setError("Please select today or a future date.");
      return;
    }

    if (!formData.location.trim()) {
      setError("Please enter the service location.");
      return;
    }

    if (formData.notes.length > 500) {
      setError("Notes cannot exceed 500 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const bookingData = {
        service: service._id,
        bookingDate: formData.bookingDate,
        bookingTime: formData.bookingTime,
        location: formData.location.trim(),
        notes: formData.notes.trim(),
      };

      const response = await API.post("/bookings", bookingData);

      setSuccess(
        response.data?.message ||
          "Your booking has been submitted successfully."
      );

      setFormData({
        bookingDate: "",
        bookingTime: "",
        location: "",
        notes: "",
      });

      setTimeout(() => {
        navigate("/customer/dashboard");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your booking. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated || user?.role !== "customer") {
    return null;
  }

  if (loading) {
    return (
      <div className="booking-page">
        <div className="booking-loading">
          <div className="booking-spinner"></div>
          <p>Loading service details...</p>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="booking-page">
        <div className="booking-error-card">
          <h2>Service Not Found</h2>
          <p>{error || "We could not find the selected service."}</p>
          <button type="button" onClick={() => navigate("/services")}>
            Back to Services
          </button>
        </div>
      </div>
    );
  }

  const providerName =
    service.provider?.fullName || "Service Provider";

  return (
    <div className="booking-page">
      <div className="booking-container">
        <div className="booking-heading">
          <span className="booking-eyebrow">NALA SERVICE</span>
          <h1>Book a Service</h1>
          <p>
            Complete the form below to request a service from a
            trusted professional.
          </p>
        </div>

        <div className="booking-service-card">
          <div className="booking-service-info">
            <span className="booking-category">
              {service.category}
            </span>

            <h2>{service.serviceName}</h2>
            <p>{service.description}</p>

            <div className="booking-service-details">
              <span>
                <strong>Provider:</strong> {providerName}
              </span>
              <span>
                <strong>Location:</strong> {service.location}
              </span>
              <span>
                <strong>Phone:</strong> {service.phone}
              </span>
            </div>
          </div>

          <div className="booking-price">
            <span>Service Price</span>
            <strong>
              {Number(service.price || 0).toLocaleString()} GMD
            </strong>
          </div>
        </div>

        <div className="booking-form-card">
          <div className="booking-form-heading">
            <h2>Booking Information</h2>
            <p>
              Please provide the details for your requested service.
            </p>
          </div>

          {error && (
            <div
              className="booking-alert booking-alert-error"
              role="alert"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              className="booking-alert booking-alert-success"
              role="status"
            >
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="booking-form-grid">
              <div className="booking-form-group">
                <label htmlFor="bookingDate">
                  Preferred Date *
                </label>
                <input
                  type="date"
                  id="bookingDate"
                  name="bookingDate"
                  min={getTodayDate()}
                  value={formData.bookingDate}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                />
              </div>

              <div className="booking-form-group">
                <label htmlFor="bookingTime">
                  Preferred Time *
                </label>
                <input
                  type="time"
                  id="bookingTime"
                  name="bookingTime"
                  value={formData.bookingTime}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                />
              </div>

              <div className="booking-form-group booking-full-width">
                <label htmlFor="location">
                  Service Location *
                </label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  placeholder="Enter where you need the service"
                  value={formData.location}
                  onChange={handleChange}
                  maxLength={150}
                  required
                  disabled={submitting}
                />
              </div>

              <div className="booking-form-group booking-full-width">
                <label htmlFor="notes">Additional Notes</label>
                <textarea
                  id="notes"
                  name="notes"
                  placeholder="Provide additional information about your booking (optional)"
                  value={formData.notes}
                  onChange={handleChange}
                  maxLength={500}
                  rows={5}
                  disabled={submitting}
                />
                <small className="booking-character-count">
                  {formData.notes.length}/500 characters
                </small>
              </div>
            </div>

            <div className="booking-customer-info">
              <h3>Customer Information</h3>
              <p>
                <strong>Name:</strong> {user?.fullName || "Customer"}
              </p>
              <p>
                <strong>Email:</strong> {user?.email || "Not available"}
              </p>
            </div>

            <div className="booking-form-actions">
              <button
                type="button"
                className="booking-cancel-btn"
                onClick={() => navigate("/services")}
                disabled={submitting}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="booking-submit-btn"
                disabled={submitting || service.isAvailable === false}
              >
                {submitting ? "Submitting Booking..." : "Confirm Booking"}
              </button>
            </div>

            <p className="booking-notice">
              Your booking will be submitted as a pending request.
              The provider will review and respond to it.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Booking;
