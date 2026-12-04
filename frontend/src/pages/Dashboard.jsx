import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ClothingCard from "../components/ClothingCard";
import { useAuth } from "../context/AuthContext";
import { getCategories, getClothes, getSavedOutfits } from "../services/clothesService";

const QUICK_OCCASIONS = [
  { value: "university", label: "University" },
  { value: "work", label: "Work" },
  { value: "casual", label: "Casual outing" },
  { value: "party", label: "Party" },
];

const CATEGORY_IMAGES = {
  accessory: "/categories/accessory.jpg",
  bottom: "/categories/bottom.jpg",
  dress: "/categories/dress.jpg",
  outerwear: "/categories/outerwear.jpg",
  shoes: "/categories/shoes.jpg",
  top: "/categories/top.jpg",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [categories, setCategories] = useState([]);
  const [savedCount, setSavedCount] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getClothes().then((r) => r.data).catch(() => []),
      getCategories().then((r) => r.data).catch(() => []),
      getSavedOutfits().then((r) => r.data.length).catch(() => 0),
    ]).then(([clothesData, catsData, savedLen]) => {
      if (!cancelled) {
        setItems(clothesData);
        setCategories(catsData);
        setSavedCount(savedLen);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    if (!items) return { total: null, colors: 0, styles: 0, byCategory: {} };
    const byCategory = {};
    const colorSet = new Set();
    const styleSet = new Set();
    items.forEach((item) => {
      byCategory[item.category] = (byCategory[item.category] || 0) + 1;
      if (item.color) colorSet.add(item.color.toLowerCase());
      if (item.style) styleSet.add(item.style.toLowerCase());
    });
    return {
      total: items.length,
      colors: colorSet.size,
      styles: styleSet.size,
      byCategory,
    };
  }, [items]);

  const recentItems = items ? items.slice(0, 4) : [];

  return (
    <div className="sw-container sw-page">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <h1 className="sw-page-title">Welcome back, {user.firstName}</h1>
          <p className="sw-page-subtitle">
            Here is a snapshot of your closet and shortcuts to plan today&apos;s outfit.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/add" className="sw-btn sw-btn-accent">+ Add item</Link>
          <Link to="/wardrobe" className="sw-btn sw-btn-secondary">Browse wardrobe</Link>
        </div>
      </div>

      <section className="sw-dash-top mb-5">
        <div className="sw-panel sw-panel-pad d-flex flex-column justify-content-between">
          <div>
            <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--sw-ink-muted)" }}>
              Wardrobe overview
            </span>
            <div className="d-flex align-items-baseline gap-3 mt-2">
              <span className="sw-display sw-tabular" style={{ fontSize: "clamp(2.75rem, 5vw, 3.8rem)" }}>
                {stats.total === null ? "—" : stats.total}
              </span>
              <span style={{ color: "var(--sw-ink-secondary)", fontSize: "1rem" }}>
                {stats.total === 1 ? "clothing piece" : "clothing pieces"}
              </span>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-4 pt-3 mt-4" style={{ borderTop: "1px solid var(--sw-border)" }}>
            <div>
              <div style={{ fontSize: "0.78rem", color: "var(--sw-ink-muted)" }}>Colors</div>
              <div className="sw-tabular" style={{ fontWeight: 600, fontSize: "1.1rem" }}>
                {stats.total === null ? "—" : stats.colors}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.78rem", color: "var(--sw-ink-muted)" }}>Styles</div>
              <div className="sw-tabular" style={{ fontWeight: 600, fontSize: "1.1rem" }}>
                {stats.total === null ? "—" : stats.styles}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.78rem", color: "var(--sw-ink-muted)" }}>Categories used</div>
              <div className="sw-tabular" style={{ fontWeight: 600, fontSize: "1.1rem" }}>
                {stats.total === null ? "—" : Object.keys(stats.byCategory).length}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.78rem", color: "var(--sw-ink-muted)" }}>Saved outfits</div>
              <Link to="/saved-outfits" className="sw-tabular" style={{ fontWeight: 600, fontSize: "1.1rem" }}>
                {savedCount === null ? "—" : savedCount}
              </Link>
            </div>
          </div>
        </div>

        <div
          className="sw-panel sw-panel-pad d-flex flex-column justify-content-between"
          style={{ background: "var(--sw-ink)", borderColor: "var(--sw-ink)", color: "#f6f5f2" }}
        >
          <div>
            <span style={{ fontSize: "0.8rem", opacity: 0.7 }}>Outfit planner</span>
            <h2 className="sw-display mt-1 mb-2" style={{ color: "#ffffff", fontSize: "2rem" }}>
              Where are you heading?
            </h2>
            <p style={{ opacity: 0.78, fontSize: "0.88rem", marginBottom: "1.1rem" }}>
              Jump straight to outfit ideas or customize by season.
            </p>
            <div className="d-flex flex-wrap gap-2 mb-3">
              {QUICK_OCCASIONS.map((o) => (
                <Link
                  key={o.value}
                  to={`/suggestions?occasion=${o.value}`}
                  className="sw-btn sw-btn-sm"
                  style={{
                    background: "rgba(255,255,255,0.1)",
                    color: "#ffffff",
                    borderColor: "rgba(255,255,255,0.18)",
                  }}
                >
                  {o.label}
                </Link>
              ))}
            </div>
          </div>
          <Link
            to="/occasion"
            className="sw-btn"
            style={{ background: "#ffffff", color: "var(--sw-ink)" }}
          >
            All occasions &amp; seasons
          </Link>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="sw-section-title" style={{ letterSpacing: "0.04em", textTransform: "uppercase", fontSize: "0.95rem" }}>
              Shop your closet by category
            </h2>
            <Link
              to="/wardrobe"
              style={{ fontSize: "0.84rem", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: "4px", color: "var(--sw-ink)" }}
            >
              View all
            </Link>
          </div>
          <div className="sw-cat-grid">
            {categories.map((cat) => {
              const count = stats.byCategory[cat.name] || 0;
              const imgSrc = CATEGORY_IMAGES[cat.name.trim().toLowerCase()];
              return (
                <Link
                  key={cat.id}
                  to={`/wardrobe?category=${encodeURIComponent(cat.name)}`}
                  className="sw-cat-card"
                >
                  {imgSrc && (
                    <img
                      src={imgSrc}
                      alt={cat.name}
                      className="sw-cat-img"
                      loading="lazy"
                    />
                  )}
                  <div className="sw-cat-bar">
                    <span className="sw-cat-name">{cat.name}</span>
                    <span className="sw-cat-count">
                      {stats.total === null ? "—" : `${count} ${count === 1 ? "item" : "items"}`}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="sw-section-title">Recently added</h2>
          {recentItems.length > 0 && (
            <Link to="/wardrobe" style={{ fontSize: "0.86rem", fontWeight: 600 }}>
              Manage wardrobe
            </Link>
          )}
        </div>

        {items === null ? (
          <div className="sw-clothing-grid">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="sw-panel" style={{ overflow: "hidden" }}>
                <div className="sw-skeleton" style={{ aspectRatio: "4 / 5", borderRadius: 0 }} />
                <div className="p-3">
                  <div className="sw-skeleton mb-2" style={{ height: 16, width: "70%" }} />
                  <div className="sw-skeleton" style={{ height: 12, width: "45%" }} />
                </div>
              </div>
            ))}
          </div>
        ) : recentItems.length === 0 ? (
          <div className="sw-empty">
            <h3 className="sw-empty-title">Your closet is ready</h3>
            <p className="sw-empty-text">
              Start by uploading a top, a bottom, and a pair of shoes to unlock personalized outfit combinations.
            </p>
            <Link to="/add" className="sw-btn sw-btn-primary">
              Add your first piece
            </Link>
          </div>
        ) : (
          <div className="sw-clothing-grid">
            {recentItems.map((item) => (
              <ClothingCard
                key={item.id}
                item={item}
                actions={
                  <Link to={`/edit/${item.id}`} className="sw-btn sw-btn-secondary sw-btn-sm">
                    Edit
                  </Link>
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
