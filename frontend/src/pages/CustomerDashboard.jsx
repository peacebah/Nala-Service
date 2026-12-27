
import { useState, useEffect, useCallback } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api.js";
import "./CustomerDashboard.css";

function CustomerDashboard() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [cancellingId, setCancellingId] = useState(null);

  // Load only the logged-in customer's bookings
  const fetchBookings = useCallback(async () => {
    if (!isAuthenticated || user?.role !== "customer") {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await API.get("/bookings");

      const data =
        response.data?.bookings ||
        response.data?.data ||
        response.data;

      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Customer bookings error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your bookings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatStatus = (status) => {
    if (!status) return "Pending";

    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Customers can cancel only pending or accepted bookings
  const canCancel = (booking) =>
    ["pending", "accepted"].includes(booking.status);

  const cancelBooking = async (booking) => {
    if (!booking?._id || !canCancel(booking)) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(booking._id);
      setError("");
      setMessage("");

      const response = await API.put(`/bookings/${booking._id}`, {
        status: "cancelled"
      });

      setMessage(
        response.data?.message || "Booking cancelled successfully."
      );

      setSelectedBooking(null);
      await fetchBookings();
    } catch (err) {
      console.error("Booking cancellation error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to cancel this booking. Please try again."
      );
    } finally {
      setCancellingId(null);
    }
  };

  // Search and filter customer bookings
  const filteredBookings = bookings.filter((booking) => {
    const serviceName = booking.service?.serviceName || "";
    const providerName = booking.provider?.fullName || "";
    const location = booking.location || "";
    const status = booking.status || "pending";

    const search = searchTerm.toLowerCase();

    const matchesSearch = [
      serviceName,
      providerName,
      location,
      status
    ].some((value) =>
      String(value).toLowerCase().includes(search)
    );

    const matchesFilter =
      activeFilter === "all" || status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  // Customer booking statistics
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const acceptedBookings = bookings.filter(
    (booking) => booking.status === "accepted"
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === "cancelled"
  ).length;

  // Redirect users who are not customers
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "customer") {
    const destination = {
      admin: "/admin/dashboard",
      provider: "/provider/dashboard"
    };

    return (
      <Navigate
        to={destination[user?.role] || "/"}
        replace
      />
    );
  }

  if (loading) {
    return (
      <div className="customer-dashboard">
        <div className="customer-loading">
          <div className="customer-spinner"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="customer-dashboard">

      {/* Customer Header */}
      <header className="customer-dashboard-header">
        <div className="customer-header-content">

          <div className="customer-brand">
            <h2>NALA SERVICE</h2>
            <p>Connecting You to Trusted Services.</p>
          </div>

          <div className="customer-header-actions">
            <button
              type="button"
              className="customer-browse-btn"
              onClick={() => navigate("/services")}
            >
              Browse Services
            </button>

            <button
              type="button"
              className="customer-refresh-btn"
              onClick={fetchBookings}
            >
              Refresh
            </button>

            <button
              type="button"
              className="customer-logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>

        </div>
      </header>

      <main className="customer-dashboard-main">

        {/* Welcome */}
        <section className="customer-welcome">
          <div>
            <span className="customer-eyebrow">
              CUSTOMER DASHBOARD
            </span>

            <h1>
              Welcome, {user?.fullName || "Customer"}!
            </h1>

            <p>
              Manage your bookings and connect with trusted
              service professionals across The Gambia.
            </p>
          </div>
        </section>

        {/* Success Message */}
        {message && (
          <div className="customer-alert customer-alert-success">
            <span>{message}</span>

            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Dismiss success message"
            >
              ×
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="customer-alert customer-alert-error">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error message"
            >
              ×
            </button>
          </div>
        )}

        {/* Booking Overview */}
        <section className="customer-dashboard-section">

          <div className="customer-section-heading">
            <h2>Your Booking Overview</h2>
            <p>Track the progress of your service requests.</p>
          </div>

          <div className="customer-stats">

            <article className="customer-stat-card">
              <span>Total Bookings</span>
              <strong>{totalBookings}</strong>
            </article>

            <article className="customer-stat-card">
              <span>Pending</span>
              <strong>{pendingBookings}</strong>
            </article>

            <article className="customer-stat-card">
              <span>Accepted</span>
              <strong>{acceptedBookings}</strong>
            </article>

            <article className="customer-stat-card">
              <span>Completed</span>
              <strong>{completedBookings}</strong>
            </article>

            <article className="customer-stat-card">
              <span>Cancelled</span>
              <strong>{cancelledBookings}</strong>
            </article>

          </div>
        </section>

        {/* My Bookings */}
        <section className="customer-bookings-section">

          <div className="customer-section-heading">
            <div>
              <h2>My Bookings</h2>
              <p>View and manage your service requests.</p>
            </div>

            <button
              type="button"
              className="customer-new-booking-btn"
              onClick={() => navigate("/services")}
            >
              + Book a Service
            </button>
          </div>

          {/* Search and Filter */}
          <div className="customer-booking-controls">

            <input
              type="search"
              className="customer-search"
              placeholder="Search your bookings..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label="Search bookings"
            />

            <select
              className="customer-filter"
              value={activeFilter}
              onChange={(event) => setActiveFilter(event.target.value)}
              aria-label="Filter bookings by status"
            >
              <option value="all">All Bookings</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

          </div>

          {/* Booking List */}
          {filteredBookings.length > 0 ? (

            <div className="customer-booking-list">

              {filteredBookings.map((booking) => (

                <article
                  className="customer-booking-card"
                  key={booking._id}
                >

                  <div className="customer-booking-main">

                    <div className="customer-booking-title">

                      <div>
                        <span className="customer-booking-category">
                          {booking.service?.category || "Service"}
                        </span>

                        <h3>
                          {booking.service?.serviceName ||
                            "Service Booking"}
                        </h3>
                      </div>

                      <span
                        className={`customer-status customer-status-${booking.status || "pending"}`}
                      >
                        {formatStatus(booking.status)}
                      </span>

                    </div>

                    <div className="customer-booking-details">

                      <p>
                        <strong>Provider:</strong>{" "}
                        {booking.provider?.fullName || "Not available"}
                      </p>

                      <p>
                        <strong>Date:</strong>{" "}
                        {formatDate(booking.bookingDate)}
                      </p>

                      <p>
                        <strong>Time:</strong>{" "}
                        {booking.bookingTime || "Not specified"}
                      </p>

                      <p>
                        <strong>Location:</strong>{" "}
                        {booking.location || "Not specified"}
                      </p>

                      <p>
                        <strong>Price:</strong>{" "}
                        {Number(
                          booking.price ?? booking.service?.price ?? 0
                        ).toLocaleString()}{" "}
                        GMD
                      </p>

                    </div>
                  </div>

                  <div className="customer-booking-actions">

                    <button
                      type="button"
                      className="customer-view-btn"
                      onClick={() => setSelectedBooking(booking)}
                    >
                      View Details
                    </button>

                    {canCancel(booking) && (
                      <button
                        type="button"
                        className="customer-cancel-btn"
                        onClick={() => cancelBooking(booking)}
                        disabled={cancellingId === booking._id}
                      >
                        {cancellingId === booking._id
                          ? "Cancelling..."
                          : "Cancel Booking"}
                      </button>
                    )}

                  </div>

                </article>

              ))}

            </div>

          ) : (

            <div className="customer-empty-state">

              <div className="customer-empty-icon">📋</div>

              <h3>No Bookings Found</h3>

              <p>
                {bookings.length === 0
                  ? "You have not booked any services yet. Explore our services to get started."
                  : "No bookings match your search or selected filter."}
              </p>

              {bookings.length === 0 && (
                <button
                  type="button"
                  onClick={() => navigate("/services")}
                >
                  Explore Services
                </button>
              )}

            </div>

          )}

        </section>

        {/* Customer Information */}
        <section className="customer-dashboard-note">
          <div>
            <h3>Find the help you need with NALA SERVICE</h3>
            <p>
              Book services, track your requests, and stay updated
              on your bookings.
            </p>
          </div>
        </section>

      </main>

      {/* Booking Details Modal */}
      {selectedBooking && (

        <div
          className="customer-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >

          <div
            className="customer-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="customer-modal-header">

              <div>
                <span>BOOKING DETAILS</span>

                <h2>
                  {selectedBooking.service?.serviceName ||
                    "Service Booking"}
                </h2>
              </div>

              <button
                type="button"
                className="customer-modal-close"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
              >
                ×
              </button>

            </div>

            <div className="customer-modal-body">

              <p>
                <strong>Booking Status:</strong>{" "}
                {formatStatus(selectedBooking.status)}
              </p>

              <p>
                <strong>Provider:</strong>{" "}
                {selectedBooking.provider?.fullName || "Not available"}
              </p>

              <p>
                <strong>Provider Phone:</strong>{" "}
                {selectedBooking.provider?.phone || "Not available"}
              </p>

              <p>
                <strong>Booking Date:</strong>{" "}
                {formatDate(selectedBooking.bookingDate)}
              </p>

              <p>
                <strong>Booking Time:</strong>{" "}
                {selectedBooking.bookingTime || "Not specified"}
              </p>

              <p>
                <strong>Location:</strong>{" "}
                {selectedBooking.location || "Not specified"}
              </p>

              <p>
                <strong>Price:</strong>{" "}
                {Number(
                  selectedBooking.price ??
                    selectedBooking.service?.price ??
                    0
                ).toLocaleString()}{" "}
                GMD
              </p>

              <div className="customer-modal-notes">
                <strong>Additional Notes</strong>

                <p>
                  {selectedBooking.notes ||
                    "No additional notes provided."}
                </p>
              </div>

            </div>

            <div className="customer-modal-actions">

              {canCancel(selectedBooking) && (
                <button
                  type="button"
                  className="customer-cancel-btn"
                  disabled={cancellingId === selectedBooking._id}
                  onClick={() => cancelBooking(selectedBooking)}
                >
                  {cancellingId === selectedBooking._id
                    ? "Cancelling..."
                    : "Cancel Booking"}
                </button>
              )}

              <button
                type="button"
                className="customer-modal-done"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>

            </div>

          </div>
        </div>

      )}

      {/* Footer */}
      <footer className="customer-dashboard-footer">
        <p>© 2026 NALA SERVICE. All rights reserved.</p>
      </footer>

    </div>
  );
}

export default CustomerDashboard;
