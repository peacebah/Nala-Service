
import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="nala-footer">
      <div className="footer-container">

        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            NALA <span>SERVICE</span>
          </Link>

          <p>
            Connecting you with trusted service professionals
            across The Gambia.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/services">Services</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

        <div className="footer-contact">
          <h3>Our Mission</h3>
          <p>
            Making it easier to find reliable local services
            and connect with trusted professionals.
          </p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 NALA SERVICE. All rights reserved.</p>
        <span>Serving communities across The Gambia.</span>
      </div>
    </footer>
  );
}
