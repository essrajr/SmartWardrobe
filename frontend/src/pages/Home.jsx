import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="sw-container">
      <section className="sw-hero">
        <div>
          <h1 className="sw-hero-title">
            Your closet, curated for every occasion.
          </h1>
          <p className="sw-hero-lead">
            Photograph your clothes once, organize them by season, color, and style,
            and get balanced outfit combinations tailored to where you are going.
          </p>
          <div className="d-flex flex-wrap gap-2">
            {user ? (
              <>
                <Link to="/dashboard" className="sw-btn sw-btn-primary sw-btn-lg">
                  Open my dashboard
                </Link>
                <Link to="/occasion" className="sw-btn sw-btn-secondary sw-btn-lg">
                  Plan an outfit
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="sw-btn sw-btn-primary sw-btn-lg">
                  Start your wardrobe
                </Link>
                <Link to="/login" className="sw-btn sw-btn-secondary sw-btn-lg">
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>

        <aside className="sw-lookbook-board" aria-label="Sample outfit preview">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <div style={{ fontSize: "0.78rem", color: "var(--sw-ink-muted)", fontWeight: 600 }}>
                Curated pairing
              </div>
              <div className="sw-display" style={{ fontSize: "1.6rem" }}>
                Workday minimal
              </div>
            </div>
            <span className="sw-chip sw-chip-accent sw-tabular" style={{ fontWeight: 600 }}>
              96% match
            </span>
          </div>

          <div className="sw-lookbook-grid">
            <div className="sw-lookbook-tile">
              <span style={{ fontSize: "0.76rem", color: "var(--sw-ink-muted)" }}>Top</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.94rem" }}>Oxford shirt</div>
                <div className="d-flex align-items-center gap-2 mt-1" style={{ fontSize: "0.8rem", color: "var(--sw-ink-secondary)" }}>
                  <span className="sw-swatch sw-swatch-light" style={{ backgroundColor: "#fcfbf8" }} />
                  White, Formal
                </div>
              </div>
            </div>

            <div className="sw-lookbook-tile sw-lookbook-tile-dark">
              <span style={{ fontSize: "0.76rem", opacity: 0.7 }}>Bottom</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.94rem" }}>Tailored trousers</div>
                <div className="d-flex align-items-center gap-2 mt-1" style={{ fontSize: "0.8rem", opacity: 0.85 }}>
                  <span className="sw-swatch" style={{ backgroundColor: "#1f304d", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.3)" }} />
                  Navy, Formal
                </div>
              </div>
            </div>

            <div className="sw-lookbook-tile sw-lookbook-tile-accent">
              <span style={{ fontSize: "0.76rem", opacity: 0.8 }}>Shoes</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.94rem" }}>Leather loafers</div>
                <div className="d-flex align-items-center gap-2 mt-1" style={{ fontSize: "0.8rem", opacity: 0.9 }}>
                  <span className="sw-swatch" style={{ backgroundColor: "#6f4e37", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.3)" }} />
                  Brown, All seasons
                </div>
              </div>
            </div>

            <div className="sw-lookbook-tile">
              <span style={{ fontSize: "0.76rem", color: "var(--sw-ink-muted)" }}>Color harmony</span>
              <div>
                <div className="d-flex gap-2 mb-2">
                  <span className="sw-swatch sw-swatch-light" style={{ width: 18, height: 18, backgroundColor: "#fcfbf8" }} />
                  <span className="sw-swatch" style={{ width: 18, height: 18, backgroundColor: "#1f304d" }} />
                  <span className="sw-swatch" style={{ width: 18, height: 18, backgroundColor: "#6f4e37" }} />
                </div>
                <div style={{ fontSize: "0.82rem", color: "var(--sw-ink-secondary)" }}>
                  Neutral palette with matching style
                </div>
              </div>
            </div>
          </div>
        </aside>
      </section>

      <section
        className="py-5"
        style={{ borderTop: "1px solid var(--sw-border)" }}
        aria-label="How Smart Wardrobe works"
      >
        <div className="row g-4 align-items-start">
          <div className="col-lg-5">
            <h2 className="sw-display" style={{ fontSize: "clamp(1.9rem, 3vw, 2.5rem)", margin: 0 }}>
              Built around what you already own.
            </h2>
            <p style={{ color: "var(--sw-ink-secondary)", marginTop: "0.75rem", maxWidth: "42ch" }}>
              Every account stays private. Your photos and wardrobe belong only to you,
              ready whenever you need to decide what to wear.
            </p>
          </div>
          <div className="col-lg-7">
            <div className="row g-3">
              <div className="col-sm-6">
                <div className="sw-panel sw-panel-pad h-100">
                  <h3 className="sw-section-title mb-2">Catalog in seconds</h3>
                  <p className="mb-0" style={{ color: "var(--sw-ink-secondary)", fontSize: "0.9rem" }}>
                    Upload a picture, pick its category, color, season, and style, then filter
                    your entire closet at a glance.
                  </p>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="sw-panel sw-panel-pad h-100">
                  <h3 className="sw-section-title mb-2">Scored outfit ideas</h3>
                  <p className="mb-0" style={{ color: "var(--sw-ink-secondary)", fontSize: "0.9rem" }}>
                    Pick an occasion—from university to weddings—and get combinations ranked
                    by color harmony and style consistency.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
