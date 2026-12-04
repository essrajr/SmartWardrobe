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
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <h1 className="sw-page-title">Welcome back, {user.firstName}</h1>
          <p className="sw-page-subtitle">
            Your private closet overview, color spectrum, and instant outfit studio.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/add" className="sw-btn sw-btn-primary">+ Add item</Link>
          <Link to="/wardrobe" className="sw-btn sw-btn-secondary">Browse wardrobe</Link>
        </div>
      </div>

      <section className="sw-dash-hero mb-5">
        <div className="sw-panel sw-panel-pad d-flex flex-column justify-content-between gap-4">
          <div>
            <div className="d-flex align-items-baseline gap-3">
              <span className="sw-display sw-tabular" style={{ fontSize: "clamp(3rem, 5.2vw, 4.4rem)" }}>
                {stats.total === null ? "—" : stats.total}
              </span>
              <span style={{ color: "var(--sw-ink-secondary)", fontSize: "1.05rem" }}>
                {stats.total === 1 ? "garment cataloged" : "garments cataloged"}
              </span>
            </div>

            <div className="d-flex flex-wrap gap-4 mt-4">
              <div>
                <div style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>Colors</div>
                <div className="sw-tabular" style={{ fontWeight: 500, fontSize: "1.2rem" }}>
                  {stats.total === null ? "—" : stats.colors}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>Styles</div>
                <div className="sw-tabular" style={{ fontWeight: 500, fontSize: "1.2rem" }}>
                  {stats.total === null ? "—" : stats.styles}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>Categories</div>
                <div className="sw-tabular" style={{ fontWeight: 500, fontSize: "1.2rem" }}>
                  {stats.total === null ? "—" : Object.keys(stats.byCategory).length}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>Saved outfits</div>
                <Link to="/saved-outfits" className="sw-tabular" style={{ fontWeight: 500, fontSize: "1.2rem" }}>
                  {savedCount === null ? "—" : savedCount}
                </Link>
              </div>
            </div>
          </div>

          <div>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>
                Closet color spectrum
              </span>
              {stats.colorCounts.length > 0 && (
                <span style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-secondary)" }}>
                  Top tone: {stats.colorCounts[0].meta.label}
                </span>
              )}
            </div>
            {stats.colorCounts.length > 0 ? (
              <>
                <div className="sw-spectrum-bar mb-2" aria-label="Color distribution of your wardrobe">
                  {stats.colorCounts.map(({ color, count, meta }) => (
                    <div
                      key={color}
                      title={`${meta.label}: ${count}`}
                      style={{
                        flex: count,
                        backgroundColor: meta.hex,
                      }}
                    />
                  ))}
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {stats.colorCounts.slice(0, 6).map(({ color, count, meta }) => (
                    <span key={color} className="sw-chip sw-tabular">
                      <span
                        className={`sw-swatch ${meta.light ? "sw-swatch-light" : ""}`}
                        style={{ backgroundColor: meta.hex }}
                      />
                      {meta.label} ({count})
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>
                Add items to see your wardrobe&apos;s color balance appear here.
              </div>
            )}
          </div>
        </div>

        <div className="sw-dash-planner">
          <img
            src="/editorial/hero-atelier.jpg"
            alt="Luxury wardrobe atelier"
            className="sw-dash-planner-bg"
          />
          <div className="sw-dash-planner-scrim" aria-hidden="true" />
          <div className="sw-dash-planner-body">
            <h2 className="sw-display mb-2" style={{ fontSize: "clamp(1.75rem, 2.8vw, 2.35rem)" }}>
              Where are you heading?
            </h2>
            <p style={{ color: "var(--sw-ink-secondary)", fontSize: "0.94rem", marginBottom: "1.1rem" }}>
              Jump straight to scored looks or customize by season and temperature.
            </p>
            <div className="d-flex flex-wrap gap-2 mb-3">
              {QUICK_OCCASIONS.map((o) => (
                <Link
                  key={o.value}
                  to={`/suggestions?occasion=${o.value}`}
                  className="sw-btn sw-btn-sm"
                  style={{ background: "rgba(227, 226, 218, 0.14)", color: "#ffffff" }}
                >
                  {o.label}
                </Link>
              ))}
            </div>
            <Link to="/occasion" className="sw-btn sw-btn-primary">
              Open outfit planner
            </Link>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-baseline mb-3">
            <h2 className="sw-section-title">Explore by category</h2>
            <Link
              to="/wardrobe"
              style={{ fontSize: "0.9rem", textDecoration: "underline", textUnderlineOffset: "5px" }}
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
        <div className="d-flex justify-content-between align-items-baseline mb-3">
          <h2 className="sw-section-title">Recently added</h2>
          {recentItems.length > 0 && (
            <Link to="/wardrobe" style={{ fontSize: "0.9rem", textDecoration: "underline", textUnderlineOffset: "5px" }}>
              Manage wardrobe
            </Link>
          )}
        </div>

        {items === null ? (
          <div className="sw-clothing-grid">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="sw-panel" style={{ overflow: "hidden" }}>
                <div className="sw-skeleton" style={{ aspectRatio: "4 / 5" }} />
                <div className="p-3">
                  <div className="sw-skeleton mb-2" style={{ height: 16, width: "70%" }} />
                  <div className="sw-skeleton" style={{ height: 12, width: "45%" }} />
                </div>
              </div>
            ))}
          </div>
        ) : recentItems.length === 0 ? (
          <div className="sw-empty">
            <h3 className="sw-empty-title">Your atelier is ready</h3>
            <p className="sw-empty-text">
              Upload at least one top, one bottom (or a dress), and a pair of shoes to start generating color-matched outfits.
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
