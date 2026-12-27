
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./ProviderBookings.css";

function ProviderBooking() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/bookings");

      const data =
        response.data?.bookings ??
        response.data?.data ??
        response.data;

      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load booking requests. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateBookingStatus = async (bookingId, status) => {
    if (updatingId) return;

    try {
      setUpdatingId(bookingId);
      setError("");
      setSuccess("");

      await API.put(`/bookings/${bookingId}`, { status });

      setSuccess(`Booking ${status} successfully.`);
      setSelectedBooking(null);

      await fetchBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update this booking. Please try again."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const customerName = booking.customer?.fullName || "";
      const serviceName = booking.service?.serviceName || "";

      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        customerName.toLowerCase().includes(searchValue) ||
        serviceName.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" || booking.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  const formatDate = (date) => {
    if (!date) return "Not provided";

    return new Date(date).toLocaleDateString();
  };

  const formatPrice = (booking) => {
    const price = booking.price ?? booking.service?.price;

    if (price === undefined || price === null) return "Not provided";

    return `GMD ${Number(price).toLocaleString()}`;
  };

  const getStatusClass = (status) => {
    return `provider-booking-status ${status || "pending"}`;
  };

  const getCustomerName = (booking) =>
    booking.customer?.fullName || "Customer";

  const getServiceName = (booking) =>
    booking.service?.serviceName || "Service";

  return (
    <div className="provider-booking-page">
      <header className="provider-booking-header">
        <div className="provider-booking-header-inner">
          <div>
            <h2>NALA SERVICE</h2>
            <p>Connecting You to Trusted Services.</p>
          </div>

          <button
            type="button"
            className="provider-booking-back-btn"
            onClick={() => navigate("/provider/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>
      </header>

      <main className="provider-booking-main">
        <section className="provider-booking-heading">
          <span>PROVIDER WORKSPACE</span>
          <h1>Booking Requests</h1>
          <p>
            Review customer bookings and manage your service requests.
          </p>
        </section>

        {success && (
          <div className="provider-booking-alert success" role="status">
            {success}
          </div>
        )}

        {error && (
          <div className="provider-booking-alert error" role="alert">
            {error}
          </div>
        )}

        <section className="provider-booking-summary">
          <div className="provider-booking-stat">
            <span>Total Bookings</span>
            <strong>{bookings.length}</strong>
          </div>

          <div className="provider-booking-stat">
            <span>Pending</span>
            <strong>
              {bookings.filter((b) => b.status === "pending").length}
            </strong>
          </div>

          <div className="provider-booking-stat">
            <span>Accepted</span>
            <strong>
              {bookings.filter((b) => b.status === "accepted").length}
            </strong>
          </div>

          <div className="provider-booking-stat">
            <span>Completed</span>
            <strong>
              {bookings.filter((b) => b.status === "completed").length}
            </strong>
          </div>
        </section>

        <section className="provider-booking-list-section">
          <div className="provider-booking-list-heading">
            <div>
              <h2>Customer Bookings</h2>
              <p>Search and filter your booking requests.</p>
            </div>

            <button
              type="button"
              className="provider-booking-refresh-btn"
              onClick={fetchBookings}
              disabled={loading || updatingId !== null}
            >
              Refresh
            </button>
          </div>

          <div className="provider-booking-filters">
            <input
              type="search"
              placeholder="Search customer or service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {loading ? (
            <div className="provider-booking-message">
              Loading booking requests...
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="provider-booking-message">
              <h3>No bookings found</h3>
              <p>
                There are no bookings matching your search or filter.
              </p>
            </div>
          ) : (
            <div className="provider-booking-table-wrapper">
              <table className="provider-booking-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td>{getCustomerName(booking)}</td>
                      <td>{getServiceName(booking)}</td>
                      <td>{formatDate(booking.bookingDate)}</td>
                      <td>{booking.bookingTime || booking.time || "—"}</td>
                      <td>{formatPrice(booking)}</td>
                      <td>
                        <span className={getStatusClass(booking.status)}>
                          {booking.status || "pending"}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="provider-booking-view-btn"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {selectedBooking && (
        <div
          className="provider-booking-modal-overlay"
          onClick={() => {
            if (!updatingId) setSelectedBooking(null);
          }}
        >
          <div
            className="provider-booking-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="provider-booking-modal-header">
              <div>
                <span>BOOKING DETAILS</span>
                <h2>{getServiceName(selectedBooking)}</h2>
              </div>

              <button
                type="button"
                disabled={updatingId === selectedBooking._id}
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
              >
                ×
              </button>
            </div>

            <div className="provider-booking-details">
              <p>
                <strong>Customer:</strong>{" "}
                {getCustomerName(selectedBooking)}
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {selectedBooking.customer?.email || "Not provided"}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {selectedBooking.customer?.phone || "Not provided"}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {formatDate(selectedBooking.bookingDate)}
              </p>

              <p>
                <strong>Time:</strong>{" "}
                {selectedBooking.bookingTime ||
                  selectedBooking.time ||
                  "Not provided"}
              </p>

              <p>
                <strong>Location:</strong>{" "}
                {selectedBooking.location || "Not provided"}
              </p>

              <p>
                <strong>Price:</strong> {formatPrice(selectedBooking)}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span className={getStatusClass(selectedBooking.status)}>
                  {selectedBooking.status || "pending"}
                </span>
              </p>

              <div className="provider-booking-notes">
                <strong>Customer Notes</strong>
                <p>
                  {selectedBooking.notes || "No additional notes."}
                </p>
              </div>
            </div>

            <div className="provider-booking-modal-actions">
              {selectedBooking.status === "pending" && (
                <>
                  <button
                    type="button"
                    className="provider-accept-btn"
                    disabled={updatingId === selectedBooking._id}
                    onClick={() =>
                      updateBookingStatus(selectedBooking._id, "accepted")
                    }
                  >
                    {updatingId === selectedBooking._id
                      ? "Processing..."
                      : "Accept Booking"}
                  </button>

                  <button
                    type="button"
                    className="provider-reject-btn"
                    disabled={updatingId === selectedBooking._id}
                    onClick={() =>
                      updateBookingStatus(selectedBooking._id, "rejected")
                    }
                  >
                    {updatingId === selectedBooking._id
                      ? "Processing..."
                      : "Reject Booking"}
                  </button>
                </>
              )}

              {selectedBooking.status === "accepted" && (
                <button
                  type="button"
                  className="provider-complete-btn"
                  disabled={updatingId === selectedBooking._id}
                  onClick={() =>
                    updateBookingStatus(selectedBooking._id, "completed")
                  }
                >
                  {updatingId === selectedBooking._id
                    ? "Processing..."
                    : "Mark as Completed"}
                </button>
              )}

              <button
                type="button"
                className="provider-cancel-modal-btn"
                disabled={updatingId === selectedBooking._id}
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="provider-booking-footer">
        <p>Serving communities across The Gambia.</p>
        <p>© 2026 NALA SERVICE. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default ProviderBooking;
