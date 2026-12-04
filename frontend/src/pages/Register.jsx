import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../services/authService";
import { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({
    firstName: "", lastName: "", age: "", email: "", password: "",
  });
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
    <div className="container py-5" style={{ maxWidth: 480 }}>
      <h2 className="mb-4">Create your account</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-6 mb-3">
            <label className="form-label">First name</label>
            <input name="firstName" className="form-control"
                   value={form.firstName} onChange={handleChange} required />
          </div>
          <div className="col-6 mb-3">
            <label className="form-label">Last name</label>
            <input name="lastName" className="form-control"
                   value={form.lastName} onChange={handleChange} required />
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label">Age</label>
          <input type="number" name="age" min="5" max="120" className="form-control"
                 value={form.age} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input type="email" name="email" className="form-control"
                 value={form.email} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Password (min. 6 characters)</label>
          <input type="password" name="password" minLength="6" className="form-control"
                 value={form.password} onChange={handleChange} required />
        </div>
        <button className="btn btn-dark w-100" disabled={loading}>
          {loading ? "Creating..." : "Register"}
        </button>
      </form>
      <p className="mt-3 text-center">
        Already registered? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}