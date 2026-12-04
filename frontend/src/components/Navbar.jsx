import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand" to="/">Smart Wardrobe</Link>
        <div className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
          {user ? (
            <>
              <NavLink className="nav-link" to="/dashboard">Dashboard</NavLink>
              <NavLink className="nav-link" to="/wardrobe">My Wardrobe</NavLink>
              <NavLink className="nav-link" to="/add">Add Item</NavLink>
              <NavLink className="nav-link" to="/occasion">Outfits</NavLink>
              <NavLink className="nav-link" to="/profile">Profile</NavLink>
              <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink className="nav-link" to="/login">Login</NavLink>
              <NavLink className="btn btn-light btn-sm" to="/register">Register</NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}