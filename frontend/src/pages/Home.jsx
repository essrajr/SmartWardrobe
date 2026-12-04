import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="container py-5 text-center">
      <h1 className="display-4 fw-bold">Smart Wardrobe</h1>
      <p className="lead text-muted">
        Build your digital wardrobe and get outfit ideas for every occasion.
      </p>
      {user ? (
        <Link to="/dashboard" className="btn btn-dark btn-lg">Go to my dashboard</Link>
      ) : (
        <div className="d-flex gap-2 justify-content-center">
          <Link to="/register" className="btn btn-dark btn-lg">Get started</Link>
          <Link to="/login" className="btn btn-outline-dark btn-lg">Login</Link>
        </div>
      )}
    </div>
  );
}