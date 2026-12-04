import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ClothingCard from "../components/ClothingCard";
import { useAuth } from "../context/AuthContext";
import { getCategories, getClothes, getSavedOutfits } from "../services/clothesService";
import { getColorMeta } from "../utils/colors";

const QUICK_OCCASIONS = [
  { value: "work", label: "Work" },
  { value: "party", label: "Party" },
  { value: "university", label: "University" },
  { value: "casual", label: "Casual" },
  { value: "sport", label: "Sport" },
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
    if (!items) return { total: null, colors: 0, styles: 0, byCategory: {}, colorCounts: [] };
    const byCategory = {};
    const colorMap = {};
    const styleSet = new Set();
    items.forEach((item) => {
      byCategory[item.category] = (byCategory[item.category] || 0) + 1;
      if (item.color) {
        const c = item.color.trim().toLowerCase();
        colorMap[c] = (colorMap[c] || 0) + 1;
      }
      if (item.style) styleSet.add(item.style.toLowerCase());
    });
    const colorCounts = Object.entries(colorMap)
      .sort((a, b) => b[1] - a[1])
      .map(([color, count]) => ({ color, count, meta: getColorMeta(color) }));

    return {
      total: items.length,
      colors: colorCounts.length,
      styles: styleSet.size,
      byCategory,
      colorCounts,
    };
  }, [items]);

  const recentItems = items ? items.slice(0, 4) : [];

  return (
    <div className="sw-container sw-page">
      {/* Editorial Atelier Banner */}
      <section className="sw-dash-banner">
        <div className="sw-dash-banner-content">
          <div>
            <h1 className="sw-page-title">Hello, {user.firstName}</h1>
            <p className="sw-page-subtitle">
              Curate your private closet, inspect your color balance, and dress for any occasion.
            </p>

            <div className="d-flex flex-wrap gap-4 mt-4 pt-3" style={{ borderTop: "1px solid var(--sw-line-strong)" }}>
              <div>
                <div style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>Pieces</div>
                <div className="sw-serif sw-tabular" style={{ fontSize: "2.1rem", lineHeight: 1.05 }}>
                  {stats.total === null ? "—" : stats.total}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>Colors</div>
                <div className="sw-serif sw-tabular" style={{ fontSize: "2.1rem", lineHeight: 1.05 }}>
                  {stats.total === null ? "—" : stats.colors}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>Styles</div>
                <div className="sw-serif sw-tabular" style={{ fontSize: "2.1rem", lineHeight: 1.05 }}>
                  {stats.total === null ? "—" : stats.styles}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>Saved looks</div>
                <Link to="/saved-outfits" className="sw-serif sw-tabular" style={{ fontSize: "2.1rem", lineHeight: 1.05, display: "inline-block" }}>
                  {savedCount === null ? "—" : savedCount}
                </Link>
              </div>
            </div>
          </div>

          <div>
            {stats.colorCounts.length > 0 && (
              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>
                    Closet color spectrum
                  </span>
                  <span style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-secondary)", fontWeight: 500 }}>
                    Dominant: {stats.colorCounts[0].meta.label}
                  </span>
                </div>
                <div className="sw-spectrum-bar mb-2" aria-label="Color distribution of your wardrobe">
                  {stats.colorCounts.map(({ color, count, meta }) => (
                    <div
                      key={color}
                      title={`${meta.label}: ${count}`}
                      style={{ flex: count, backgroundColor: meta.hex }}
                    />
                  ))}
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {stats.colorCounts.slice(0, 5).map(({ color, count, meta }) => (
                    <span key={color} className="sw-chip sw-tabular" style={{ background: "#ffffff" }}>
                      <span
                        className={`sw-swatch ${meta.light ? "sw-swatch-light" : ""}`}
                        style={{ backgroundColor: meta.hex }}
                      />
                      {meta.label} ({count})
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="d-flex flex-wrap gap-2">
              <Link to="/add" className="sw-btn sw-btn-primary">+ Add garment</Link>
              <Link to="/wardrobe" className="sw-btn sw-btn-secondary">Open wardrobe</Link>
            </div>
          </div>
        </div>

        <div className="sw-dash-banner-media">
          <img src="/editorial/hero-atelier.jpg" alt="Curated Parisian wardrobe atelier" />
          <div className="sw-dash-banner-overlay">
            <div>
              <div style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>
                Instant outfit studio
              </div>
              <div className="d-flex flex-wrap gap-1 mt-1">
                {QUICK_OCCASIONS.map((o) => (
                  <Link
                    key={o.value}
                    to={`/suggestions?occasion=${o.value}`}
                    className="sw-chip"
                    style={{ fontWeight: 500 }}
                  >
                    {o.label}
                  </Link>
                ))}
              </div>
            </div>
            <Link to="/occasion" className="sw-btn sw-btn-primary sw-btn-sm">
              Plan an outfit
            </Link>
          </div>
        </div>
      </section>

      {/* 6-Column lamode.tn Luxury Category Showcase */}
      {categories.length > 0 && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-baseline mb-3">
            <h2 className="sw-section-title">Shop your closet by category</h2>
            <Link
              to="/wardrobe"
              style={{ fontSize: "var(--step-small)", fontWeight: 500, textDecoration: "underline", textUnderlineOffset: "4px" }}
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

      {/* Recently Added Lookbook */}
      <section>
        <div className="d-flex justify-content-between align-items-baseline mb-3">
          <h2 className="sw-section-title">Latest additions</h2>
          {recentItems.length > 0 && (
            <Link
              to="/wardrobe"
              style={{ fontSize: "var(--step-small)", fontWeight: 500, textDecoration: "underline", textUnderlineOffset: "4px" }}
            >
              Manage wardrobe
            </Link>
          )}
        </div>

        {items === null ? (
          <div className="sw-clothing-grid">
            {[0, 1, 2, 3].map((n) => (
              <div key={n}>
                <div className="sw-skeleton" style={{ aspectRatio: "3 / 4" }} />
                <div className="pt-2">
                  <div className="sw-skeleton mb-2" style={{ height: 16, width: "68%" }} />
                  <div className="sw-skeleton" style={{ height: 12, width: "42%" }} />
                </div>
              </div>
            ))}
          </div>
        ) : recentItems.length === 0 ? (
          <div className="sw-empty">
            <h3 className="sw-empty-title">Your atelier is ready</h3>
            <p className="sw-empty-text">
              Upload at least one top, one bottom (or a dress/jumpsuit), and a pair of shoes to unlock color-matched outfits.
            </p>
            <Link to="/add" className="sw-btn sw-btn-primary">
              Add your first garment
            </Link>
          </div>
        ) : (
          <div className="sw-clothing-grid">
            {recentItems.map((item) => (
              <ClothingCard
                key={item.id}
                item={item}
                actions={
                  <Link to={`/edit/${item.id}`} className="sw-btn sw-btn-bone sw-btn-sm">
                    Edit piece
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
