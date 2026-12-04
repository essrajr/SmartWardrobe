import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getMe } from "../services/authService";
import { getClothes } from "../services/clothesService";

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(user);
  const [itemCount, setItemCount] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getMe()
      .then((res) => {
        if (!cancelled) setProfile(res.data);
      })
      .catch(() => {});
    getClothes()
      .then((res) => {
        if (!cancelled) setItemCount(res.data.length);
      })
      .catch(() => {
        if (!cancelled) setItemCount(0);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const display = profile || user;
  const initials = `${display?.firstName?.[0] || ""}${display?.lastName?.[0] || ""}`.toUpperCase() || "U";

  return (
    <div className="sw-container sw-page">
      <div style={{ maxWidth: 680 }}>
        <div className="mb-4">
          <h1 className="sw-page-title">Profile</h1>
          <p className="sw-page-subtitle">Your Smart Wardrobe account information.</p>
        </div>

        <div className="sw-panel sw-panel-pad mb-4">
          <div className="d-flex flex-wrap align-items-center gap-3 pb-4 mb-4" style={{ borderBottom: "1px solid var(--sw-border)" }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 14,
                background: "var(--sw-accent)",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--sw-font-display)",
                fontSize: "1.75rem",
                letterSpacing: "0.02em",
              }}
            >
              {initials}
            </div>
            <div>
              <h2 className="sw-section-title" style={{ fontSize: "1.2rem" }}>
                {display.firstName} {display.lastName}
              </h2>
              <p className="mb-0" style={{ color: "var(--sw-ink-secondary)", fontSize: "0.9rem" }}>
                {display.email}
              </p>
            </div>
            <div className="ms-sm-auto">
              <span className="sw-chip sw-chip-accent sw-tabular" style={{ padding: "0.35rem 0.75rem", fontWeight: 600 }}>
                {itemCount === null ? "..." : `${itemCount} ${itemCount === 1 ? "piece" : "pieces"} in closet`}
              </span>
            </div>
          </div>

          <dl className="row g-3 mb-0">
            <div className="col-sm-6">
              <dt style={{ fontSize: "0.78rem", color: "var(--sw-ink-muted)", fontWeight: 600 }}>First name</dt>
              <dd className="mb-0 mt-1" style={{ fontWeight: 500 }}>{display.firstName}</dd>
            </div>
            <div className="col-sm-6">
              <dt style={{ fontSize: "0.78rem", color: "var(--sw-ink-muted)", fontWeight: 600 }}>Last name</dt>
              <dd className="mb-0 mt-1" style={{ fontWeight: 500 }}>{display.lastName}</dd>
            </div>
            <div className="col-sm-6">
              <dt style={{ fontSize: "0.78rem", color: "var(--sw-ink-muted)", fontWeight: 600 }}>Age</dt>
              <dd className="mb-0 mt-1 sw-tabular" style={{ fontWeight: 500 }}>{display.age ?? "—"}</dd>
            </div>
            <div className="col-sm-6">
              <dt style={{ fontSize: "0.78rem", color: "var(--sw-ink-muted)", fontWeight: 600 }}>Email</dt>
              <dd className="mb-0 mt-1" style={{ fontWeight: 500 }}>{display.email}</dd>
            </div>
          </dl>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Link to="/wardrobe" className="sw-btn sw-btn-primary">View my wardrobe</Link>
          <Link to="/add" className="sw-btn sw-btn-secondary">Add a clothing item</Link>
        </div>
      </div>
    </div>
  );
}
