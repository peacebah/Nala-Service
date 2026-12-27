
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    location.state?.message || ""
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const getDashboardPath = (user) => {
    const roles =
      Array.isArray(user?.roles) && user.roles.length > 0
        ? user.roles
        : [user?.role];

    if (roles.includes("admin")) {
      return "/admin/dashboard";
    }

    if (roles.includes("provider")) {
      return "/provider/dashboard";
    }

    return "/customer/dashboard";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/login", {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      const data = response.data;
      const token = data.token || data.accessToken;
      const user = data.user;

      if (!token || !user) {
        throw new Error(
          "The server response is missing your account information or login token."
        );
      }

      login(user, token);
      navigate(getDashboardPath(user), { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Login failed. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <main className="login-main">
        <section className="login-card">
          <div className="login-card-heading">
            <span>WELCOME BACK</span>
            <h1>Sign In</h1>
            <p>
              Enter your account details to access your dashboard.
            </p>
          </div>

          {success && (
            <div className="login-alert success" role="status">
              {success}
            </div>
          )}

          {error && (
            <div className="login-alert error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <label htmlFor="login-email">Email Address</label>

            <input
              id="login-email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              autoComplete="email"
              required
            />

            <label htmlFor="login-password">Password</label>

            <div className="login-password-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="login-password-toggle"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <button
              type="submit"
              className="login-submit-btn"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="login-register-link">
            <p>
              Don't have an account?{" "}
              <Link to="/register">Create an account</Link>
            </p>
          </div>

          <div className="login-home-link">
            <Link to="/">← Back to Home</Link>
          </div>
        </section>
      </main>

      <footer className="login-footer">
        <p>© 2026 NALA SERVICE. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Login;
