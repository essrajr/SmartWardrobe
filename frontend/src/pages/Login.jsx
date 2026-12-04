import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/authService";
import { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { saveSession } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await login(form);
      saveSession(res.data);
      navigate("/dashboard");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sw-auth-split">
      <div className="sw-auth-visual">
        <img src="/editorial/hero-atelier.jpg" alt="Curated Parisian wardrobe atelier" />
        <div className="sw-auth-visual-caption">
          <h2 className="sw-serif mb-2" style={{ fontSize: "clamp(2rem, 3.2vw, 2.9rem)", color: "#ffffff", lineHeight: 1.02 }}>
            Your closet, always composed.
          </h2>
          <p className="mb-0" style={{ color: "#e3e1da", maxWidth: "38ch" }}>
            Sign back in to browse your garments, color palette, and saved looks.
          </p>
        </div>
      </div>

      <div className="sw-auth-form-pane">
        <div className="sw-auth-inner">
          <div className="mb-4">
            <h1 className="sw-page-title">Welcome back</h1>
            <p className="sw-page-subtitle">Log in to access your digital wardrobe.</p>
          </div>

          {error && <div className="sw-alert sw-alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="sw-label" htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                name="email"
                className="sw-input"
                placeholder="you@example.com"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="sw-label mb-0" htmlFor="login-password">Password</label>
                <button
                  type="button"
                  className="sw-btn sw-btn-ghost sw-btn-sm"
                  style={{ padding: "0.2rem 0.45rem" }}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                className="sw-input"
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="sw-btn sw-btn-primary sw-btn-lg w-100" disabled={loading}>
              {loading ? "Signing in..." : "Log in"}
            </button>
          </form>

          <p className="mt-4" style={{ color: "var(--sw-ink-secondary)", fontSize: "0.94rem" }}>
            New to Smart Wardrobe?{" "}
            <Link to="/register" style={{ fontWeight: 500, textDecoration: "underline", textUnderlineOffset: "4px" }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
