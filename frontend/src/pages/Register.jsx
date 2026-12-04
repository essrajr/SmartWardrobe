import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../services/authService";
import { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    age: "",
    email: "",
    password: "",
  });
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
      const res = await register({ ...form, age: Number(form.age) });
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
        <img src="/editorial/hero-main.jpg" alt="Editorial look in structured dark wool overcoat" />
        <div className="sw-auth-visual-caption">
          <h2 className="sw-serif mb-2" style={{ fontSize: "clamp(2rem, 3.2vw, 2.9rem)", color: "#ffffff", lineHeight: 1.02 }}>
            Start your digital lookbook.
          </h2>
          <p className="mb-0" style={{ color: "#e3e1da", maxWidth: "38ch" }}>
            Keep every garment private to your account and discover effortless color pairings.
          </p>
        </div>
      </div>

      <div className="sw-auth-form-pane">
        <div className="sw-auth-inner">
          <div className="mb-4">
            <h1 className="sw-page-title">Create account</h1>
            <p className="sw-page-subtitle">Set up your private wardrobe in under a minute.</p>
          </div>

          {error && <div className="sw-alert sw-alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="row g-3 mb-3">
              <div className="col-sm-6">
                <label className="sw-label" htmlFor="reg-first">First name</label>
                <input
                  id="reg-first"
                  name="firstName"
                  className="sw-input"
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-sm-6">
                <label className="sw-label" htmlFor="reg-last">Last name</label>
                <input
                  id="reg-last"
                  name="lastName"
                  className="sw-input"
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="sw-label" htmlFor="reg-age">Age</label>
              <input
                id="reg-age"
                type="number"
                name="age"
                min="5"
                max="120"
                className="sw-input"
                value={form.age}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="sw-label" htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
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
                <label className="sw-label mb-0" htmlFor="reg-password">Password (min. 6 characters)</label>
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
                id="reg-password"
                type={showPassword ? "text" : "password"}
                name="password"
                minLength="6"
                className="sw-input"
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="sw-btn sw-btn-primary sw-btn-lg w-100" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-4" style={{ color: "var(--sw-ink-secondary)", fontSize: "0.94rem" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ fontWeight: 500, textDecoration: "underline", textUnderlineOffset: "4px" }}>
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
