
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api.js";
import "./AdminDashboard.css";

function AdminDashboard() {
  const { user, logout } = useAuth();

  // Dashboard data
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [requests, setRequests] = useState([]);

  // Interface state
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [saving, setSaving] = useState(false);

  // Editing state
  const [editingUser, setEditingUser] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [editingBooking, setEditingBooking] = useState(null);

  // Get the ID from an account
  const getAccountId = (account) =>
    account?._id || account?.id || "";

  // Get arrays from API responses
  const getArray = (response, keys = []) => {
    if (Array.isArray(response?.data)) {
      return response.data;
    }

    for (const key of keys) {
      if (Array.isArray(response?.data?.[key])) {
        return response.data[key];
      }
    }

    return [];
  };

  // Load all dashboard information
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      API.get("/auth/users"),
      API.get("/services/admin/all"),
      API.get("/bookings"),
      API.get("/auth/users/provider-requests"),
    ]);

    const [usersResult, servicesResult, bookingsResult, requestsResult] =
      results;

    if (usersResult.status === "fulfilled") {
      setUsers(getArray(usersResult.value, ["users", "data"]));
    } else {
      console.error("Users loading error:", usersResult.reason);
      setUsers([]);
    }

    if (servicesResult.status === "fulfilled") {
      setServices(getArray(servicesResult.value, ["services", "data"]));
    } else {
      console.error("Services loading error:", servicesResult.reason);
      setServices([]);
    }

    if (bookingsResult.status === "fulfilled") {
      setBookings(getArray(bookingsResult.value, ["bookings", "data"]));
    } else {
      console.error("Bookings loading error:", bookingsResult.reason);
      setBookings([]);
    }

    if (requestsResult.status === "fulfilled") {
      setRequests(
        getArray(requestsResult.value, [
          "requests",
          "providerRequests",
          "data",
        ])
      );
    } else {
      console.error("Provider requests loading error:", requestsResult.reason);
      setRequests([]);
    }

    if (results.some((result) => result.status === "rejected")) {
      setError(
        "Some dashboard information could not be loaded. Check your backend routes and server."
      );
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Messages
  const showMessage = (text) => {
    setMessage(text);
    setError("");
  };

  const showError = (err, fallback) => {
    console.error(err);
    setError(err.response?.data?.message || fallback);
    setMessage("");
  };

  // Use one role field as the source of truth
  const getUserRole = (account) => account?.role || "customer";

  // Protect the currently logged-in administrator
  const isMainAdmin = (account) => {
    return (
      String(getAccountId(account)) === String(getAccountId(user))
    );
  };

  // Search helper
  const matchesSearch = (item, fields) => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return true;

    return fields.some((field) =>
      String(field ?? "").toLowerCase().includes(search)
    );
  };

  // ==========================================
  // PROVIDER ACCESS REQUESTS
  // ==========================================

  const approveProvider = async (userId) => {
    if (!window.confirm("Approve this provider request?")) return;

    try {
      const response = await API.put(
        `/auth/users/${userId}/approve-provider`
      );

      showMessage(
        response.data?.message || "Provider request approved successfully."
      );

      await fetchDashboardData();
    } catch (err) {
      showError(err, "Unable to approve provider request.");
    }
  };

  const rejectProvider = async (userId) => {
    if (!window.confirm("Reject this provider request?")) return;

    try {
      const response = await API.put(
        `/auth/users/${userId}/reject-provider`
      );

      showMessage(
        response.data?.message || "Provider request rejected."
      );

      await fetchDashboardData();
    } catch (err) {
      showError(err, "Unable to reject provider request.");
    }
  };

  // ==========================================
  // USER MANAGEMENT
  // ==========================================

  const saveUser = async (event) => {
    event.preventDefault();

    if (!editingUser) return;

    setSaving(true);

    try {
      const response = await API.put(
        `/auth/users/${editingUser._id}`,
        {
          fullName: editingUser.fullName,
          email: editingUser.email,
          phone: editingUser.phone,
        }
      );

      showMessage(
        response.data?.message || "User updated successfully."
      );

      setEditingUser(null);
      await fetchDashboardData();
    } catch (err) {
      showError(err, "Unable to update user.");
    } finally {
      setSaving(false);
    }
  };

  const toggleUserStatus = async (account) => {
    if (isMainAdmin(account)) {
      setError("Your administrator account cannot be deactivated.");
      return;
    }

    const action = account.isActive ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} this user?`)) {
      return;
    }

    try {
      await API.put(`/auth/users/${account._id}`, {
        isActive: !account.isActive,
      });

      showMessage(`User ${action}d successfully.`);
      await fetchDashboardData();
    } catch (err) {
      showError(err, `Unable to ${action} user.`);
    }
  };

  const deleteUser = async (account) => {
    if (isMainAdmin(account)) {
      setError("Your administrator account cannot be deleted.");
      return;
    }

    if (
      !window.confirm(
        `Delete ${account.fullName}? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await API.delete(`/auth/users/${account._id}`);

      showMessage("User deleted successfully.");
      await fetchDashboardData();
    } catch (err) {
      showError(err, "Unable to delete user.");
    }
  };

  // ==========================================
  // SERVICE MANAGEMENT
  // ==========================================

  const saveService = async (event) => {
    event.preventDefault();

    if (!editingService) return;

    setSaving(true);

    try {
      const response = await API.put(
        `/services/${editingService._id}`,
        {
          serviceName: editingService.serviceName,
          category: editingService.category,
          description: editingService.description,
          location: editingService.location,
          price: Number(editingService.price),
          phone: editingService.phone,
          isAvailable: editingService.isAvailable,
        }
      );

      showMessage(
        response.data?.message || "Service updated successfully."
      );

      setEditingService(null);
      await fetchDashboardData();
    } catch (err) {
      showError(err, "Unable to update service.");
    } finally {
      setSaving(false);
    }
  };

  const toggleServiceStatus = async (service) => {
    try {
      await API.put(`/services/${service._id}`, {
        isAvailable: !service.isAvailable,
      });

      showMessage(
        service.isAvailable
          ? "Service deactivated successfully."
          : "Service activated successfully."
      );

      await fetchDashboardData();
    } catch (err) {
      showError(err, "Unable to change service status.");
    }
  };

  const deleteService = async (service) => {
    if (!window.confirm(`Delete "${service.serviceName}"?`)) return;

    try {
      await API.delete(`/services/${service._id}`);

      showMessage("Service deleted successfully.");
      await fetchDashboardData();
    } catch (err) {
      showError(err, "Unable to delete service.");
    }
  };

  // ==========================================
  // BOOKING MANAGEMENT
  // ==========================================

  const saveBooking = async (event) => {
    event.preventDefault();

    if (!editingBooking) return;

    setSaving(true);

    try {
      const response = await API.put(
        `/bookings/${editingBooking._id}`,
        {
          status: editingBooking.status,
          bookingDate: editingBooking.bookingDate,
          bookingTime: editingBooking.bookingTime,
          location: editingBooking.location,
          notes: editingBooking.notes,
        }
      );

      showMessage(
        response.data?.message || "Booking updated successfully."
      );

      setEditingBooking(null);
      await fetchDashboardData();
    } catch (err) {
      showError(err, "Unable to update booking.");
    } finally {
      setSaving(false);
    }
  };

  const deleteBooking = async (booking) => {
    if (!window.confirm("Are you sure you want to delete this booking?")) {
      return;
    }

    try {
      await API.delete(`/bookings/${booking._id}`);

      showMessage("Booking deleted successfully.");
      await fetchDashboardData();
    } catch (err) {
      showError(err, "Unable to delete booking.");
    }
  };

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const totalUsers = users.length;

  const totalAdmins = users.filter(
    (account) => account.role === "admin"
  ).length;

  const totalProviders = users.filter(
    (account) => account.role === "provider"
  ).length;

  const totalCustomers = users.filter(
    (account) => account.role === "customer"
  ).length;

  const totalServices = services.length;

  const availableServices = services.filter(
    (service) => service.isAvailable === true
  ).length;

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="admin-loading">
          <div className="admin-spinner"></div>
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN DASHBOARD
  // ==========================================

  return (
    <div className="admin-dashboard">

      {/* HEADER */}
      <header className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>
            Welcome, {user?.fullName || "Administrator"}
          </p>
        </div>

        <div className="admin-header-actions">
          <button
            className="admin-refresh-btn"
            onClick={fetchDashboardData}
          >
            Refresh
          </button>

          <button
            className="admin-logout-btn"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </header>

      {/* MESSAGES */}
      {message && (
        <div className="admin-success-message">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {error && (
        <div className="admin-error-message">
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {/* NAVIGATION */}
      <nav className="admin-tabs">
        {[
          ["overview", "Overview"],
          ["users", "User Management"],
          ["requests", `Provider Requests (${requests.length})`],
          ["services", "Service Management"],
          ["bookings", "Booking Management"],
        ].map(([tab, label]) => (
          <button
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => {
              setActiveTab(tab);
              setSearchTerm("");
              setEditingUser(null);
              setEditingService(null);
              setEditingBooking(null);
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* ================================== */}
      {/* OVERVIEW */}
      {/* ================================== */}

      {activeTab === "overview" && (
        <section className="admin-section">
          <h2>Dashboard Overview</h2>

          <div className="admin-stats-grid">
            <div className="admin-stat-card">
              <h3>Total Users</h3>
              <strong>{totalUsers}</strong>
            </div>

            <div className="admin-stat-card">
              <h3>Administrator Accounts</h3>
              <strong>{totalAdmins}</strong>
            </div>

            <div className="admin-stat-card">
              <h3>Providers</h3>
              <strong>{totalProviders}</strong>
            </div>

            <div className="admin-stat-card">
              <h3>Customers</h3>
              <strong>{totalCustomers}</strong>
            </div>

            <div className="admin-stat-card">
              <h3>Total Services</h3>
              <strong>{totalServices}</strong>
            </div>

            <div className="admin-stat-card">
              <h3>Available Services</h3>
              <strong>{availableServices}</strong>
            </div>

            <div className="admin-stat-card">
              <h3>Total Bookings</h3>
              <strong>{totalBookings}</strong>
            </div>

            <div className="admin-stat-card">
              <h3>Pending Bookings</h3>
              <strong>{pendingBookings}</strong>
            </div>

            <div className="admin-stat-card">
              <h3>Provider Requests</h3>
              <strong>{requests.length}</strong>
            </div>
          </div>

          <div className="admin-overview-details">
            <div className="admin-overview-card">
              <h3>Recent Users</h3>

              {users.slice(0, 5).map((account) => (
                <div className="admin-overview-item" key={account._id}>
                  <span>{account.fullName}</span>
                  <span>{getUserRole(account)}</span>
                </div>
              ))}

              {users.length === 0 && <p>No users found.</p>}
            </div>

            <div className="admin-overview-card">
              <h3>Recent Bookings</h3>

              {bookings.slice(0, 5).map((booking) => (
                <div className="admin-overview-item" key={booking._id}>
                  <span>
                    {booking.service?.serviceName || "Service booking"}
                  </span>
                  <span>{booking.status}</span>
                </div>
              ))}

              {bookings.length === 0 && <p>No bookings found.</p>}
            </div>
          </div>
        </section>
      )}

      {/* ================================== */}
      {/* USER MANAGEMENT */}
      {/* ================================== */}

      {activeTab === "users" && (
        <section className="admin-section">
          <h2>User Management</h2>

          <input
            type="text"
            className="admin-search"
            placeholder="Search by name, email, phone or role..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          {editingUser && (
            <form className="admin-edit-form" onSubmit={saveUser}>
              <h3>Edit User</h3>

              <label>Full Name</label>
              <input
                value={editingUser.fullName || ""}
                onChange={(event) =>
                  setEditingUser({
                    ...editingUser,
                    fullName: event.target.value,
                  })
                }
                required
              />

              <label>Email</label>
              <input
                type="email"
                value={editingUser.email || ""}
                onChange={(event) =>
                  setEditingUser({
                    ...editingUser,
                    email: event.target.value,
                  })
                }
                required
              />

              <label>Phone</label>
              <input
                value={editingUser.phone || ""}
                onChange={(event) =>
                  setEditingUser({
                    ...editingUser,
                    phone: event.target.value,
                  })
                }
              />

              <div className="admin-form-actions">
                <button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users
                  .filter((account) =>
                    matchesSearch(account, [
                      account.fullName,
                      account.email,
                      account.phone,
                      getUserRole(account),
                    ])
                  )
                  .map((account) => (
                    <tr key={account._id}>
                      <td>{account.fullName}</td>
                      <td>{account.email}</td>
                      <td>{account.phone || "N/A"}</td>
                      <td>{getUserRole(account)}</td>
                      <td>
                        {account.isActive ? "Active" : "Inactive"}
                      </td>
                      <td>
                        <div className="admin-action-buttons">
                          <button
                            onClick={() => setEditingUser({ ...account })}
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => toggleUserStatus(account)}
                            disabled={isMainAdmin(account)}
                          >
                            {account.isActive ? "Deactivate" : "Activate"}
                          </button>

                          <button
                            className="admin-delete-btn"
                            onClick={() => deleteUser(account)}
                            disabled={isMainAdmin(account)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                {users.length === 0 && (
                  <tr>
                    <td colSpan="6">No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ================================== */}
      {/* PROVIDER REQUESTS */}
      {/* ================================== */}

      {activeTab === "requests" && (
        <section className="admin-section">
          <h2>Provider Access Requests</h2>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Request Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => (
                  <tr key={request._id}>
                    <td>{request.fullName}</td>
                    <td>{request.email}</td>
                    <td>{request.phone || "N/A"}</td>
                    <td>
                      {request.providerRequestStatus || "Pending"}
                    </td>
                    <td>
                      <div className="admin-action-buttons">
                        <button
                          onClick={() => approveProvider(request._id)}
                        >
                          Approve
                        </button>

                        <button
                          className="admin-delete-btn"
                          onClick={() => rejectProvider(request._id)}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {requests.length === 0 && (
                  <tr>
                    <td colSpan="5">
                      No pending provider requests.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ================================== */}
      {/* SERVICE MANAGEMENT */}
      {/* ================================== */}

      {activeTab === "services" && (
        <section className="admin-section">
          <h2>Service Management</h2>

          <input
            type="text"
            className="admin-search"
            placeholder="Search service name, category or location..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          {editingService && (
            <form className="admin-edit-form" onSubmit={saveService}>
              <h3>Edit Service</h3>

              <label>Service Name</label>
              <input
                value={editingService.serviceName || ""}
                onChange={(event) =>
                  setEditingService({
                    ...editingService,
                    serviceName: event.target.value,
                  })
                }
                required
              />

              <label>Category</label>
              <input
                value={editingService.category || ""}
                onChange={(event) =>
                  setEditingService({
                    ...editingService,
                    category: event.target.value,
                  })
                }
                required
              />

              <label>Description</label>
              <textarea
                value={editingService.description || ""}
                onChange={(event) =>
                  setEditingService({
                    ...editingService,
                    description: event.target.value,
                  })
                }
                required
              />

              <label>Location</label>
              <input
                value={editingService.location || ""}
                onChange={(event) =>
                  setEditingService({
                    ...editingService,
                    location: event.target.value,
                  })
                }
                required
              />

              <label>Price</label>
              <input
                type="number"
                min="0"
                value={editingService.price ?? ""}
                onChange={(event) =>
                  setEditingService({
                    ...editingService,
                    price: event.target.value,
                  })
                }
                required
              />

              <label>Phone</label>
              <input
                value={editingService.phone || ""}
                onChange={(event) =>
                  setEditingService({
                    ...editingService,
                    phone: event.target.value,
                  })
                }
                required
              />

              <label>Availability</label>
              <select
                value={String(editingService.isAvailable)}
                onChange={(event) =>
                  setEditingService({
                    ...editingService,
                    isAvailable: event.target.value === "true",
                  })
                }
              >
                <option value="true">Available</option>
                <option value="false">Unavailable</option>
              </select>

              <div className="admin-form-actions">
                <button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Category</th>
                  <th>Provider</th>
                  <th>Location</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {services
                  .filter((service) =>
                    matchesSearch(service, [
                      service.serviceName,
                      service.category,
                      service.location,
                      service.provider?.fullName,
                    ])
                  )
                  .map((service) => (
                    <tr key={service._id}>
                      <td>{service.serviceName}</td>
                      <td>{service.category}</td>
                      <td>
                        {service.provider?.fullName || "N/A"}
                      </td>
                      <td>{service.location}</td>
                      <td>{service.price}</td>
                      <td>
                        {service.isAvailable ? "Available" : "Unavailable"}
                      </td>
                      <td>
                        <div className="admin-action-buttons">
                          <button
                            onClick={() =>
                              setEditingService({ ...service })
                            }
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => toggleServiceStatus(service)}
                          >
                            {service.isAvailable ? "Deactivate" : "Activate"}
                          </button>

                          <button
                            className="admin-delete-btn"
                            onClick={() => deleteService(service)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                {services.length === 0 && (
                  <tr>
                    <td colSpan="7">No services found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ================================== */}
      {/* BOOKING MANAGEMENT */}
      {/* ================================== */}

      {activeTab === "bookings" && (
        <section className="admin-section">
          <h2>Booking Management</h2>

          <input
            type="text"
            className="admin-search"
            placeholder="Search customer, provider, service or status..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          {editingBooking && (
            <form className="admin-edit-form" onSubmit={saveBooking}>
              <h3>Edit Booking</h3>

              <label>Booking Status</label>
              <select
                value={editingBooking.status || "pending"}
                onChange={(event) =>
                  setEditingBooking({
                    ...editingBooking,
                    status: event.target.value,
                  })
                }
              >
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <label>Booking Date</label>
              <input
                type="date"
                value={
                  editingBooking.bookingDate
                    ? String(editingBooking.bookingDate).slice(0, 10)
                    : ""
                }
                onChange={(event) =>
                  setEditingBooking({
                    ...editingBooking,
                    bookingDate: event.target.value,
                  })
                }
              />

              <label>Booking Time</label>
              <input
                type="time"
                value={editingBooking.bookingTime || ""}
                onChange={(event) =>
                  setEditingBooking({
                    ...editingBooking,
                    bookingTime: event.target.value,
                  })
                }
              />

              <label>Location</label>
              <input
                value={editingBooking.location || ""}
                onChange={(event) =>
                  setEditingBooking({
                    ...editingBooking,
                    location: event.target.value,
                  })
                }
              />

              <label>Notes</label>
              <textarea
                maxLength="500"
                value={editingBooking.notes || ""}
                onChange={(event) =>
                  setEditingBooking({
                    ...editingBooking,
                    notes: event.target.value,
                  })
                }
              />

              <div className="admin-form-actions">
                <button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={() => setEditingBooking(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Provider</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {bookings
                  .filter((booking) =>
                    matchesSearch(booking, [
                      booking.customer?.fullName,
                      booking.provider?.fullName,
                      booking.service?.serviceName,
                      booking.status,
                      booking.location,
                    ])
                  )
                  .map((booking) => (
                    <tr key={booking._id}>
                      <td>
                        {booking.customer?.fullName || "N/A"}
                      </td>
                      <td>
                        {booking.provider?.fullName || "N/A"}
                      </td>
                      <td>
                        {booking.service?.serviceName || "N/A"}
                      </td>
                      <td>
                        {booking.bookingDate
                          ? String(booking.bookingDate).slice(0, 10)
                          : "N/A"}
                      </td>
                      <td>{booking.bookingTime || "N/A"}</td>
                      <td>{booking.location || "N/A"}</td>
                      <td>{booking.status}</td>
                      <td>
                        <div className="admin-action-buttons">
                          <button
                            onClick={() =>
                              setEditingBooking({ ...booking })
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="admin-delete-btn"
                            onClick={() => deleteBooking(booking)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                {bookings.length === 0 && (
                  <tr>
                    <td colSpan="8">No bookings found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export default AdminDashboard;
