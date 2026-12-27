
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  // Use only the account's main role
  const role = user?.role;

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  const dashboard = {
    admin: "/admin/dashboard",
    provider: "/provider/dashboard",
    customer: "/customer/dashboard"
  };

  const dashboardLink = dashboard[role];

  const navLinkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  return (
    <header className="navbar">
      <div className="navbar-container">

        {/* BRAND */}
        <Link className="brand" to="/" onClick={closeMenu}>
          NALA <span>SERVICE</span>
        </Link>

        {/* MOBILE MENU BUTTON */}
        <button
          className="mobile-menu-btn"
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className={menuOpen ? "open" : ""}></span>
          <span className={menuOpen ? "open" : ""}></span>
          <span className={menuOpen ? "open" : ""}></span>
        </button>

        {/* NAVIGATION */}
        <nav className={menuOpen ? "nav-menu active" : "nav-menu"}>

          <NavLink to="/" end onClick={closeMenu} className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/services" onClick={closeMenu} className={navLinkClass}>
            Services
          </NavLink>

          {isAuthenticated ? (
            <>
              {/* CUSTOMER NAVIGATION */}
              {role === "customer" && (
                <NavLink
                  to="/customer/dashboard"
                  onClick={closeMenu}
                  className={navLinkClass}
                >
                  My Dashboard
                </NavLink>
              )}

              {/* PROVIDER NAVIGATION */}
              {role === "provider" && (
                <>
                  <NavLink
                    to="/provider/dashboard"
                    onClick={closeMenu}
                    className={navLinkClass}
                  >
                    Dashboard
                  </NavLink>

                  <NavLink
                    to="/provider/services"
                    onClick={closeMenu}
                    className={navLinkClass}
                  >
                    My Services
                  </NavLink>

                  <NavLink
                    to="/provider/bookings"
                    onClick={closeMenu}
                    className={navLinkClass}
                  >
                    Bookings
                  </NavLink>
                </>
              )}

              {/* ADMIN NAVIGATION */}
              {role === "admin" && (
                <NavLink
                  to="/admin/dashboard"
                  onClick={closeMenu}
                  className={navLinkClass}
                >
                  Admin Dashboard
                </NavLink>
              )}

              <button
                className="nav-button"
                type="button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link" onClick={closeMenu}>
                Login
              </Link>

              <Link to="/register" className="nav-cta" onClick={closeMenu}>
                Get Started
              </Link>
            </>
          )}

        </nav>
      </div>
    </header>
  );
}
