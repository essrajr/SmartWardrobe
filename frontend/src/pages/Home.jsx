import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useReveal } from "../hooks/useReveal";

const LIVE_LOOKS = [
  {
    id: "work",
    label: "Work",
    photo: "/occasions/work.jpg",
    title: "Tailored charcoal and ivory",
    score: 96,
    formula: "Ivory poplin shirt + Charcoal blazer + Navy wool trousers + Leather loafers",
    swatches: [
      { hex: "#fcfbf8", name: "Ivory", light: true },
      { hex: "#2f3332", name: "Charcoal" },
      { hex: "#1f304d", name: "Navy" },
      { hex: "#6f4e37", name: "Brown" },
    ],
    reasons: ["Timeless neutral color palette", "Consistent formal level", "Clean pattern balance"],
  },
  {
    id: "party",
    label: "Party",
    photo: "/occasions/party.jpg",
    title: "Velvet evening contrast",
    score: 94,
    formula: "Black velvet jacket + Silk midi dress + Metallic clutch + Dark heels",
    swatches: [
      { hex: "#1b1a18", name: "Black" },
      { hex: "#d8c39e", name: "Champagne", light: true },
      { hex: "#6f4e37", name: "Bronze" },
    ],
    reasons: ["Cohesive monochrome palette", "Matching elegant style", "Finished with one accessory"],
  },
  {
    id: "university",
    label: "University",
    photo: "/occasions/university.jpg",
    title: "Layered campus denim",
    score: 92,
    formula: "Oatmeal knit + Indigo denim jacket + Relaxed trousers + White sneakers",
    swatches: [
      { hex: "#d8cbb8", name: "Beige", light: true },
      { hex: "#2e4866", name: "Denim" },
      { hex: "#fcfbf8", name: "White", light: true },
    ],
    reasons: ["Neutral base with one accent color", "All pieces suit autumn", "Matching casual style"],
  },
  {
    id: "wedding",
    label: "Wedding",
    photo: "/categories/dress.jpg",
    title: "Sculpted silk evening",
    score: 97,
    formula: "Black silk midi dress + Espresso loafers or heels + Minimal steel watch",
    swatches: [
      { hex: "#1b1a18", name: "Black" },
      { hex: "#8e8c87", name: "Steel" },
      { hex: "#d8cbb8", name: "Sand", light: true },
    ],
    reasons: ["One-piece replaces top and bottom", "Cohesive monochrome palette", "High formality match"],
  },
  {
    id: "sport",
    label: "Sport",
    photo: "/occasions/sport.jpg",
    title: "Structured morning run",
    score: 91,
    formula: "Breathable jersey + Technical shorts + Running sneakers",
    swatches: [
      { hex: "#1b1a18", name: "Black" },
      { hex: "#8e8c87", name: "Gray" },
      { hex: "#3a6b52", name: "Pine" },
    ],
    reasons: ["Neutral base with one accent color", "Matching sport formality", "No outerwear in warm weather"],
  },
];

const TRIPTYCH = [
  { key: "work", title: "Tailored Workwear", tag: "Formal & smart casual", img: "/occasions/work.jpg" },
  { key: "party", title: "After-Hours Edit", tag: "Evening & elevated", img: "/occasions/party.jpg" },
  { key: "university", title: "Everyday Street", tag: "Layered casual", img: "/occasions/university.jpg" },
];

const SHOWCASE_FRAMES = [
  {
    key: "top",
    name: "Top",
    detail: "Shirts",
    img: "/categories/top.jpg",
    note: "Base layers anchor the palette—crisp neutrals open up dozens of pairings.",
  },
  {
    key: "bottom",
    name: "Bottom",
    detail: "Trousers",
    img: "/categories/bottom.jpg",
    note: "Tailored silhouettes balance proportion and lock in the outfit's formality.",
  },
  {
    key: "outerwear",
    name: "Outerwear",
    detail: "Coats",
    img: "/categories/outerwear.jpg",
    note: "Added automatically in cool weather and kept out of summer suggestions.",
  },
  {
    key: "dress",
    name: "Dress",
    detail: "One-piece",
    img: "/categories/dress.jpg",
    note: "Dresses and jumpsuits replace top and bottom in one single stroke.",
  },
  {
    key: "shoes",
    name: "Shoes",
    detail: "Footwear",
    img: "/categories/shoes.jpg",
    note: "Footwear formality is checked against trousers to prevent mismatched jumps.",
  },
  {
    key: "accessory",
    name: "Accessory",
    detail: "Details",
    img: "/categories/accessory.jpg",
    note: "Watches, eyewear, and leather goods finish a look without crowding it.",
  },
];

export default function Home() {
  const { user } = useAuth();
  const rootRef = useReveal();
  const [activeLookId, setActiveLookId] = useState("work");
  const [liftedKey, setLiftedKey] = useState("outerwear");

  const activeLook = LIVE_LOOKS.find((l) => l.id === activeLookId) || LIVE_LOOKS[0];
  const liftedFrame = SHOWCASE_FRAMES.find((f) => f.key === liftedKey) || SHOWCASE_FRAMES[2];

  return (
    <div ref={rootRef}>
      {/* 1. HERO — Bright Luxury Boutique Three-Print Editorial */}
      <section className="sw-container">
        <div className="sw-uneven-hero">
          <div className="sw-hero-rail-left">
            <h1 className="sw-hero-headline">
              Your closet, styled.
            </h1>

            <p className="sw-hero-copy">
              Photograph your garments once and let color harmony, season rules, and
              formality scoring compose complete looks for where you are going.
            </p>

            <div>
              {user ? (
                <Link to="/dashboard" className="sw-btn sw-btn-primary sw-btn-lg">
                  Open my closet
                </Link>
              ) : (
                <Link to="/register" className="sw-btn sw-btn-primary sw-btn-lg">
                  Build your wardrobe
                </Link>
              )}
            </div>

            <div className="sw-hero-print-small" data-reveal>
              <img src="/categories/accessory.jpg" alt="Watch, sunglasses, and black leather cardholder on stone" />
            </div>
          </div>

          <div className="sw-hero-rail-center">
            <div className="sw-hero-print-tall sw-shutter">
              <img
                src="/editorial/hero-main.jpg"
                alt="Editorial portrait in a deep forest wool overcoat over ivory knit"
              />
            </div>
            <p className="sw-print-caption">Structured overcoat, ivory knit, and tailored wool.</p>
          </div>

          <div className="sw-hero-rail-right">
            <div className="sw-hero-print-wide" data-reveal data-delay="2">
              <img
                src="/editorial/hero-atelier.jpg"
                alt="Curated walk-in wardrobe atelier with warm recessed lighting"
              />
            </div>
            <p className="sw-print-caption">Every piece cataloged by color, season, and formality.</p>
          </div>
        </div>
      </section>

      {/* 2. 3-COLUMN EDITORIAL OCCASION TRIPTYCH */}
      <section className="sw-container pb-5 mb-4" aria-label="Featured editorial occasions">
        <div className="d-flex justify-content-between align-items-baseline mb-3" data-reveal>
          <h2 className="sw-section-title">Dressed for the moment</h2>
          <Link
            to={user ? "/occasion" : "/register"}
            style={{ fontSize: "var(--step-small)", fontWeight: 500, textDecoration: "underline", textUnderlineOffset: "4px" }}
          >
            Explore all occasions
          </Link>
        </div>
        <div className="sw-triptych">
          {TRIPTYCH.map((card, i) => (
            <Link
              key={card.key}
              to={user ? `/suggestions?occasion=${card.key}` : "/register"}
              className="sw-triptych-card"
              data-reveal
              data-delay={String(i + 1)}
            >
              <img src={card.img} alt={card.title} loading="lazy" />
              <div className="sw-triptych-scrim" aria-hidden="true" />
              <div className="sw-triptych-label">
                <span className="sw-serif" style={{ fontSize: "1.7rem", lineHeight: 1.05 }}>{card.title}</span>
                <span style={{ fontSize: "var(--step-small)", opacity: 0.85 }}>{card.tag}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. INTERACTIVE LIVE STYLIST — One live thing */}
      <section className="sw-live-studio" aria-label="Interactive outfit scoring preview">
        <div className="sw-container">
          <div className="sw-live-grid">
            <div>
              <h2 className="sw-serif" style={{ fontSize: "var(--step-head)", lineHeight: 1.02, marginBottom: "1rem" }} data-reveal>
                Pick an occasion, inspect the logic.
              </h2>
              <p style={{ color: "var(--sw-ink-secondary)", maxWidth: "44ch", marginBottom: "1.75rem" }} data-reveal data-delay="1">
                Switch occasions below to see how Smart Wardrobe scores color harmony,
                formality alignment, pattern balance, and seasonal layering out of 100.
              </p>

              <div className="sw-season-pills mb-4" role="tablist" aria-label="Preview occasions" data-reveal data-delay="2">
                {LIVE_LOOKS.map((look) => (
                  <button
                    key={look.id}
                    type="button"
                    role="tab"
                    aria-selected={activeLook.id === look.id}
                    className={`sw-season-pill ${activeLook.id === look.id ? "selected" : ""}`}
                    onClick={() => setActiveLookId(look.id)}
                  >
                    {look.label}
                  </button>
                ))}
              </div>

              <div className="sw-panel-white p-4" data-reveal data-delay="3">
                <div className="d-flex justify-content-between align-items-baseline gap-2 mb-2">
                  <h3 style={{ fontSize: "var(--step-lead)", fontWeight: 500, margin: 0 }}>{activeLook.title}</h3>
                  <span className="sw-chip sw-chip-accent sw-tabular">{activeLook.score} / 100</span>
                </div>
                <p style={{ color: "var(--sw-ink-secondary)", marginBottom: "1rem" }}>
                  {activeLook.formula}
                </p>

                <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
                  {activeLook.swatches.map((s) => (
                    <span key={s.name} className="d-inline-flex align-items-center gap-2" style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-secondary)" }}>
                      <span
                        className={`sw-swatch ${s.light ? "sw-swatch-light" : ""}`}
                        style={{ width: 15, height: 15, backgroundColor: s.hex }}
                      />
                      {s.name}
                    </span>
                  ))}
                </div>

                <div className="d-flex flex-wrap gap-2">
                  {activeLook.reasons.map((r) => (
                    <span key={r} className="sw-chip">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="sw-live-photo-wrap" data-reveal data-delay="2">
              <img
                key={activeLook.photo}
                src={activeLook.photo}
                alt={`${activeLook.label} outfit preview — ${activeLook.title}`}
                className="sw-live-photo"
              />
              <div className="sw-live-score-bar">
                <div>
                  <div style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>
                    {activeLook.label} curation
                  </div>
                  <div style={{ fontWeight: 600, color: "var(--sw-ink)" }}>{activeLook.title}</div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <div className="sw-score-meter">
                    <div className="sw-score-fill" style={{ width: `${activeLook.score}%` }} />
                  </div>
                  <span className="sw-tabular" style={{ color: "var(--sw-champagne-ink)", fontWeight: 600 }}>
                    {activeLook.score}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SHOWCASE — Frame Run, One Lifted */}
      <section className="sw-container sw-frame-section" aria-label="Six garment categories">
        <div className="sw-frame-layout">
          <div className="d-flex flex-column justify-content-between h-100" data-reveal>
            <div>
              <h2 className="sw-serif" style={{ fontSize: "var(--step-head)", lineHeight: 1.02, marginBottom: "0.75rem" }}>
                Six categories, one system.
              </h2>
              <Link
                to={user ? "/wardrobe" : "/register"}
                style={{ fontSize: "var(--step-body)", textDecoration: "underline", textUnderlineOffset: "5px" }}
              >
                {user ? "Browse your wardrobe" : "Start cataloging pieces"}
              </Link>
            </div>

            <div className="mt-4 pt-3">
              <div style={{ fontWeight: 600, marginBottom: "0.35rem", color: "var(--sw-champagne-ink)" }}>
                {liftedFrame.name} — {liftedFrame.detail}
              </div>
              <p style={{ color: "var(--sw-ink-secondary)", margin: 0, maxWidth: "30ch" }}>
                {liftedFrame.note}
              </p>
            </div>
          </div>

          <div className="sw-frame-run">
            {SHOWCASE_FRAMES.map((frame, i) => {
              const isLifted = frame.key === liftedKey;
              return (
                <button
                  type="button"
                  key={frame.key}
                  className={`sw-frame-item ${isLifted ? "lifted" : ""}`}
                  aria-pressed={isLifted}
                  data-reveal
                  data-delay={String((i % 3) + 1)}
                  onMouseEnter={() => setLiftedKey(frame.key)}
                  onClick={() => setLiftedKey(frame.key)}
                >
                  <div className="sw-frame-photo">
                    <img src={frame.img} alt={frame.name} loading="lazy" />
                  </div>
                  <div className="sw-frame-meta">
                    <span style={{ color: isLifted ? "var(--sw-champagne-ink)" : "var(--sw-ink)", fontWeight: 600 }}>
                      {frame.name}
                    </span>
                    <span style={{ color: "var(--sw-ink-muted)" }}>{frame.detail}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FINAL CTA — Full-Bleed Atelier Photograph, Text Beside */}
      <section className="sw-cta-bleed" aria-label="Get started">
        <img
          src="/editorial/cta-rack.jpg"
          alt="Curated camel coat, emerald scarf, crisp shirt, and leather boots under warm spotlight"
          className="sw-cta-bg sw-drift-img"
          loading="lazy"
        />
        <div className="sw-cta-scrim" aria-hidden="true" />
        <div className="sw-cta-content">
          <h2 className="sw-serif" style={{ fontSize: "var(--step-head)", lineHeight: 1.02, color: "#ffffff", marginBottom: "1rem" }} data-reveal>
            Every piece earns its place.
          </h2>
          <p style={{ color: "#d7d5ce", maxWidth: "40ch", marginBottom: "1.75rem" }} data-reveal data-delay="1">
            Upload a top, a bottom, and a pair of shoes to unlock scored daily looks,
            seasonal outerwear layering, and your own saved lookbook.
          </p>
          <div data-reveal data-delay="2">
            <Link to={user ? "/add" : "/register"} className="sw-btn sw-btn-bone sw-btn-lg">
              {user ? "Add a garment now" : "Create your free closet"}
            </Link>
          </div>
        </div>
      </section>

      {/* 6. INVERTED STARK-BLACK LUXURY FOOTER */}
      <footer className="sw-footer-editorial">
        <div className="sw-container">
          <div className="row g-4">
            <div className="col-6 col-md-3">
              <div style={{ fontWeight: 600, marginBottom: "0.6rem" }}>Navigate</div>
              <div className="d-flex flex-column gap-1" style={{ fontSize: "0.94rem" }}>
                <Link to={user ? "/dashboard" : "/register"}>{user ? "Dashboard" : "Create account"}</Link>
                <Link to={user ? "/wardrobe" : "/login"}>{user ? "My wardrobe" : "Log in"}</Link>
                {user && <Link to="/occasion">Plan an outfit</Link>}
                {user && <Link to="/saved-outfits">Saved outfits</Link>}
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div style={{ fontWeight: 600, marginBottom: "0.6rem" }}>Scoring engine</div>
              <div className="d-flex flex-column gap-1" style={{ fontSize: "0.94rem", color: "#b7b5ae" }}>
                <span>Color harmony (35 pts)</span>
                <span>Formality match (25 pts)</span>
                <span>Season &amp; style (25 pts)</span>
                <span>Pattern &amp; freshness (15 pts)</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div style={{ fontWeight: 600, marginBottom: "0.6rem" }}>Privacy</div>
              <p style={{ fontSize: "0.94rem", color: "#b7b5ae", margin: 0 }}>
                Your wardrobe stays private to your account with JWT authentication and encrypted passwords.
              </p>
            </div>
            <div className="col-6 col-md-3">
              <div style={{ fontWeight: 600, marginBottom: "0.6rem" }}>Credits</div>
              <p style={{ fontSize: "var(--step-small)", color: "#b7b5ae", margin: 0 }}>
                Sport photograph by Hunter Johnson (CC0 via Wikimedia Commons). Editorial wardrobe photography bespoke for Smart Wardrobe.
              </p>
            </div>
          </div>

          <span className="sw-footer-wordmark" aria-hidden="true">
            Smart Wardrobe
          </span>

          <div className="d-flex flex-wrap justify-content-between gap-2" style={{ fontSize: "var(--step-small)", color: "#9c9a93" }}>
            <span>Smart Wardrobe — Personal Digital Closet</span>
            <span>Built with React, Spring Boot &amp; MySQL</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
