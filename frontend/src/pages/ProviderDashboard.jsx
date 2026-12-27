
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./ProviderDashboard.css";

function ProviderDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="provider-dashboard">
      <header className="provider-dashboard-header">
        <div className="provider-header-content">
          <div className="provider-brand">
            <h2>NALA SERVICE</h2>
            <p>Connecting You to Trusted Services.</p>
          </div>

          <button
            type="button"
            className="provider-logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="provider-dashboard-main">
        <section className="provider-welcome">
          <div>
            <span className="provider-eyebrow">PROVIDER DASHBOARD</span>
            <h1>
              Welcome, {user?.fullName || "Provider"}!
            </h1>
            <p>
              Manage your services, respond to customer bookings,
              and grow your business with NALA SERVICE.
            </p>
          </div>
        </section>

        <section className="provider-dashboard-section">
          <div className="provider-section-heading">
            <h2>Your Workspace</h2>
            <p>Choose what you would like to manage.</p>
          </div>

          <div className="provider-dashboard-grid">
            <article className="provider-dashboard-card">
              <div className="provider-card-icon services-icon">
                <span>▦</span>
              </div>

              <h3>Manage Services</h3>
              <p>
                Add new services, update your listings, and remove
                services you no longer offer.
              </p>

              <button
                type="button"
                onClick={() => navigate("/provider/services")}
                className="provider-card-btn"
              >
                Manage Services
                <span aria-hidden="true"> →</span>
              </button>
            </article>

            <article className="provider-dashboard-card">
              <div className="provider-card-icon bookings-icon">
                <span>✓</span>
              </div>

              <h3>Booking Requests</h3>
              <p>
                View customer booking requests and manage their
                booking status.
              </p>

              <button
                type="button"
                onClick={() => navigate("/provider/bookings")}
                className="provider-card-btn"
              >
                View Bookings
                <span aria-hidden="true"> →</span>
              </button>
            </article>

            <article className="provider-dashboard-card provider-account-card">
              <div className="provider-card-icon account-icon">
                <span>●</span>
              </div>

              <h3>Account Information</h3>
              <p>
                You are signed in as{" "}
                <strong>{user?.fullName || "Provider"}</strong>.
                Keep your account details up to date.
              </p>

              <div className="provider-account-status">
                <span className="provider-status-dot"></span>
                Account signed in
              </div>
            </article>
          </div>
        </section>

        <section className="provider-dashboard-note">
          <div>
            <h3>Grow your business with NALA SERVICE</h3>
            <p>
              Keep your service listings accurate and respond to
              customer requests promptly.
            </p>
          </div>
        </section>
      </main>

      <footer className="provider-dashboard-footer">
        <p>
          © 2026 NALA SERVICE. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default ProviderDashboard;
