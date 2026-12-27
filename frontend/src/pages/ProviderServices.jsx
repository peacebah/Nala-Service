
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "./ProviderServices.css";

const initialForm = {
  serviceName: "",
  category: "",
  description: "",
  location: "",
  price: "",
  phone: "",
  isAvailable: true,
};

const categories = [
  "Home Services",
  "Tutoring",
  "Mechanics",
  "Cleaning",
  "Electrical",
  "Plumbing",
  "Software Development",
  "Graphic Design",
  "Web Design",
  "IT Support",
  "Digital Marketing",
  "Photography",
  "Catering",
  "Beauty & Salon",
  "Tailoring",
  "Gardening",
  "Delivery Services",
];

function ProviderServices() {
  const { user } = useAuth();

  const [services, setServices] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // PROVIDER: FETCH ALL OWN SERVICES
  // This endpoint includes both available and unavailable services.
  const fetchServices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/services/provider/mine");

      const data =
        response.data?.services ||
        response.data?.data ||
        response.data;

      setServices(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your services. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id || user?.id) {
      fetchServices();
    } else {
      setServices([]);
      setLoading(false);
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openAddForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (service) => {
    setForm({
      serviceName: service.serviceName || "",
      category: service.category || "",
      description: service.description || "",
      location: service.location || "",
      price: service.price ?? "",
      phone: service.phone || "",
      isAvailable: service.isAvailable !== false,
    });

    setEditingId(service._id);
    setError("");
    setSuccess("");
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.description.trim().length < 20) {
      setError("Description must contain at least 20 characters.");
      return;
    }

    if (form.price === "" || Number(form.price) < 0) {
      setError("Please enter a valid service price.");
      return;
    }

    const payload = {
      ...form,
      serviceName: form.serviceName.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      phone: form.phone.trim(),
      price: Number(form.price),
    };

    try {
      setSaving(true);

      if (editingId) {
        await API.put(`/services/${editingId}`, payload);
        setSuccess("Your service has been updated successfully.");
      } else {
        await API.post("/services", payload);
        setSuccess("Your service has been added successfully.");
      }

      closeForm();
      await fetchServices();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your service. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (serviceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await API.delete(`/services/${serviceId}`);

      setServices((previous) =>
        previous.filter((service) => service._id !== serviceId)
      );

      setSuccess("Service deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this service. Please try again."
      );
    }
  };

  const handleAvailability = async (service) => {
    try {
      setError("");
      setSuccess("");

      const newAvailability = !service.isAvailable;

      await API.put(`/services/${service._id}`, {
        isAvailable: newAvailability,
      });

      setServices((previous) =>
        previous.map((item) =>
          item._id === service._id
            ? { ...item, isAvailable: newAvailability }
            : item
        )
      );

      setSuccess(
        newAvailability
          ? "Service is now available."
          : "Service is now unavailable."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update service availability."
      );
    }
  };

  const filteredServices = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return services;

    return services.filter((service) =>
      [
        service.serviceName,
        service.category,
        service.location,
      ].some((value) => value?.toLowerCase().includes(term))
    );
  }, [services, search]);

  return (
    <div className="provider-services-page">
      <header className="provider-services-header">
        <div className="provider-services-header-inner">
          <div>
            <h2>NALA SERVICE</h2>
            <p>Connecting You to Trusted Services.</p>
          </div>

          <button
            type="button"
            className="provider-services-back-btn"
            onClick={() => (window.location.href = "/provider/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>
      </header>

      <main className="provider-services-main">
        <section className="provider-services-heading">
          <div>
            <span>PROVIDER WORKSPACE</span>
            <h1>Manage Your Services</h1>
            <p>
              Create, update, and manage the services you offer to customers.
            </p>
          </div>

          <button
            type="button"
            className="provider-add-btn"
            onClick={openAddForm}
          >
            + Add New Service
          </button>
        </section>

        {error && (
          <div className="provider-services-alert error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="provider-services-alert success" role="status">
            {success}
          </div>
        )}

        {showForm && (
          <section className="provider-service-form-section">
            <div className="provider-service-form-heading">
              <div>
                <h2>{editingId ? "Edit Service" : "Add a New Service"}</h2>
                <p>Enter the details of the service you provide.</p>
              </div>

              <button
                type="button"
                className="provider-form-close"
                onClick={closeForm}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="provider-service-form">
              <div className="provider-form-grid">
                <label>
                  Service Name
                  <input
                    type="text"
                    name="serviceName"
                    value={form.serviceName}
                    onChange={handleChange}
                    placeholder="e.g. Home Cleaning"
                    required
                  />
                </label>

                <label>
                  Category
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Location
                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. Serrekunda"
                    required
                  />
                </label>

                <label>
                  Price (GMD)
                  <input
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="Enter your price"
                    required
                  />
                </label>

                <label>
                  Phone Number
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter your contact number"
                    required
                  />
                </label>

                <label className="provider-availability-field">
                  <span>Service Availability</span>
                  <span className="provider-availability-control">
                    <input
                      type="checkbox"
                      name="isAvailable"
                      checked={form.isAvailable}
                      onChange={handleChange}
                    />
                    Available to customers
                  </span>
                </label>

                <label className="provider-description-field">
                  Description
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the service you provide (at least 20 characters)"
                    rows="5"
                    minLength="20"
                    required
                  />
                  <small>
                    {form.description.length} characters (minimum 20)
                  </small>
                </label>
              </div>

              <div className="provider-service-form-actions">
                <button
                  type="submit"
                  className="provider-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Service"
                    : "Add Service"}
                </button>

                <button
                  type="button"
                  className="provider-discard-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="provider-services-list-section">
          <div className="provider-services-list-heading">
            <div>
              <h2>Your Service Listings</h2>
              <p>
                {services.length} service{services.length === 1 ? "" : "s"}{" "}
                listed
              </p>
            </div>

            <input
              type="search"
              className="provider-services-search"
              placeholder="Search your services..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="provider-services-empty">
              Loading your services...
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="provider-services-empty">
              <h3>
                {services.length === 0
                  ? "You have not added any services yet."
                  : "No matching services found."}
              </h3>

              <p>
                {services.length === 0
                  ? "Add your first service to make it available to customers."
                  : "Try another search term."}
              </p>

              {services.length === 0 && (
                <button
                  type="button"
                  className="provider-add-btn"
                  onClick={openAddForm}
                >
                  + Add Your First Service
                </button>
              )}
            </div>
          ) : (
            <div className="provider-services-grid">
              {filteredServices.map((service) => (
                <article
                  className="provider-service-card"
                  key={service._id}
                >
                  <div className="provider-service-card-top">
                    <span className="provider-service-category">
                      {service.category}
                    </span>

                    <span
                      className={`provider-service-status ${
                        service.isAvailable ? "available" : "unavailable"
                      }`}
                    >
                      {service.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>

                  <h3>{service.serviceName}</h3>

                  <p className="provider-service-description">
                    {service.description}
                  </p>

                  <div className="provider-service-information">
                    <p>
                      <strong>Location:</strong>{" "}
                      {service.location || "Not provided"}
                    </p>

                    <p>
                      <strong>Price:</strong> GMD{" "}
                      {Number(service.price || 0).toLocaleString()}
                    </p>

                    <p>
                      <strong>Phone:</strong>{" "}
                      {service.phone || "Not provided"}
                    </p>
                  </div>

                  <div className="provider-service-card-actions">
                    <button
                      type="button"
                      className="provider-edit-btn"
                      onClick={() => openEditForm(service)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="provider-availability-btn"
                      onClick={() => handleAvailability(service)}
                    >
                      {service.isAvailable
                        ? "Make Unavailable"
                        : "Make Available"}
                    </button>

                    <button
                      type="button"
                      className="provider-delete-btn"
                      onClick={() => handleDelete(service._id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="provider-services-footer">
        <p>© 2026 NALA SERVICE. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default ProviderServices;
