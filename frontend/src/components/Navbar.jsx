import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const initials = user
    ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || "U"
    : "";

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate("/");
  };

  return (
    <>
      <div className="sw-topbar">
        <div className="sw-container sw-topbar-inner">
          <span>Personal digital closet &amp; color-harmony outfit studio</span>
          <span className="sw-topbar-hide-sm">
            {user ? (
              <Link to="/occasion">Plan today&apos;s outfit</Link>
            ) : (
              <Link to="/register">Start your free wardrobe</Link>
            )}
          </span>
        </div>
      </div>

      <header className="sw-nav">
        <div className="sw-container">
          <div className="sw-nav-inner">
            <Link className="sw-brand" to="/" onClick={closeMenu}>
              <span className="sw-brand-serif">Smart Wardrobe</span>
            </Link>

            <nav className="sw-nav-links sw-nav-desktop" aria-label="Main navigation">
              {user ? (
                <>
                  <NavLink className="sw-nav-link" to="/dashboard">Dashboard</NavLink>
                  <NavLink className="sw-nav-link" to="/wardrobe">Wardrobe</NavLink>
                  <NavLink className="sw-nav-link" to="/occasion">Outfits</NavLink>
                  <NavLink className="sw-nav-link" to="/saved-outfits">Saved</NavLink>
                </>
              ) : (
                <>
                  <NavLink className="sw-nav-link" to="/">Lookbook</NavLink>
                  <NavLink className="sw-nav-link" to="/login">Log in</NavLink>
                </>
              )}
            </nav>

            <div className="sw-nav-actions sw-nav-desktop">
              {user ? (
                <>
                  <Link className="sw-btn sw-btn-primary sw-btn-sm" to="/add">
                    + Add item
                  </Link>
                  <NavLink className="sw-avatar-chip" to="/profile">
                    <span className="sw-avatar-badge">{initials}</span>
                    <span>{user.firstName}</span>
                  </NavLink>
                  <button type="button" className="sw-btn sw-btn-ghost sw-btn-sm" onClick={handleLogout}>
                    Log out
                  </button>
                </>
              ) : (
                <Link className="sw-btn sw-btn-primary sw-btn-sm" to="/register">
                  Create account
                </Link>
              )}
            </div>

            <button
              type="button"
              className="sw-nav-toggle"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>

          <nav className={`sw-mobile-menu ${menuOpen ? "open" : ""}`} aria-label="Mobile navigation">
            <div className="d-flex flex-column gap-2">
              {user ? (
                <>
                  <NavLink className="sw-nav-link" to="/dashboard" onClick={closeMenu}>Dashboard</NavLink>
                  <NavLink className="sw-nav-link" to="/wardrobe" onClick={closeMenu}>Wardrobe</NavLink>
                  <NavLink className="sw-nav-link" to="/add" onClick={closeMenu}>Add item</NavLink>
                  <NavLink className="sw-nav-link" to="/occasion" onClick={closeMenu}>Outfits</NavLink>
                  <NavLink className="sw-nav-link" to="/saved-outfits" onClick={closeMenu}>Saved outfits</NavLink>
                  <NavLink className="sw-nav-link" to="/profile" onClick={closeMenu}>Profile ({user.firstName})</NavLink>
                  <button type="button" className="sw-btn sw-btn-secondary mt-2" onClick={handleLogout}>
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <NavLink className="sw-nav-link" to="/" onClick={closeMenu}>Lookbook</NavLink>
                  <NavLink className="sw-nav-link" to="/login" onClick={closeMenu}>Log in</NavLink>
                  <Link className="sw-btn sw-btn-primary mt-2" to="/register" onClick={closeMenu}>
                    Create account
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
