
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api.js";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "customer",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;

    if (!fullName || !email || !phone || !password || !confirmPassword) {
      setError("Please complete all required fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!["customer", "provider"].includes(formData.role)) {
      setError("Please select a valid account type.");
      return;
    }

    try {
      setLoading(true);

      const registrationData = {
        fullName,
        email,
        phone,
        password,
        role: formData.role,
      };

      const response = await API.post(
        "/auth/register",
        registrationData
      );

      setSuccess(
        response.data?.message ||
        "Your account has been created successfully!"
      );

      setTimeout(() => {
        navigate("/login", {
          replace: true,
          state: {
            message: "Registration successful. Please log in.",
          },
        });
      }, 1500);
    } catch (err) {
      console.error(
        "Registration error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-card">
          <div className="register-heading">
            <span className="register-eyebrow">JOIN NALA SERVICE</span>
            <h1>Create Your Account</h1>
            <p>
              Join our community and connect with trusted local services
              across The Gambia.
            </p>
          </div>

          {error && (
            <div className="register-alert register-alert-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="register-alert register-alert-success" role="status">
              {success}
            </div>
          )}

          <form className="register-form" onSubmit={handleSubmit}>
            <div className="register-form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="register-form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="register-form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
                autoComplete="tel"
                required
              />
            </div>

            <div className="register-form-group">
              <label htmlFor="role">Account Type</label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="customer">Customer</option>
                <option value="provider">Service Provider</option>
              </select>
              <small>
                Choose whether you want to book services or offer services.
              </small>
            </div>

            <div className="register-form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>

            <div className="register-form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Enter your password again"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            <button
              type="submit"
              className="register-submit-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="register-login-link">
            Already have an account? <Link to="/login">Log In</Link>
          </div>

          <p className="register-terms">
            By creating an account, you agree to use NALA SERVICE responsibly.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
