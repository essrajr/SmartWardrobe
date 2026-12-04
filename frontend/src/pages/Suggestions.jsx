import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ClothingCard from "../components/ClothingCard";
import { getOutfits } from "../services/clothesService";
import { errorMessage } from "../services/api";
import { getColorMeta } from "../utils/colors";

const NEUTRALS = new Set(["black", "white", "gray", "beige", "navy", "brown"]);

const OCCASION_LABELS = {
  university: "University",
  work: "Work",
  party: "Party",
  wedding: "Wedding",
  casual: "Casual outing",
  sport: "Sport",
  formal: "Formal event",
};

function describeOutfit(outfit) {
  if (Array.isArray(outfit.reasons) && outfit.reasons.length > 0) {
    return outfit.reasons;
  }
  const items = outfit.items || [];
  const notes = [];
  const styles = [...new Set(items.map((i) => i.style).filter(Boolean))];
  if (styles.length === 1) {
    notes.push(`Consistent ${styles[0]} style`);
  }
  const colors = items.map((i) => (i.color || "").trim().toLowerCase()).filter(Boolean);
  const neutralCount = colors.filter((c) => NEUTRALS.has(c)).length;
  if (colors.length > 0 && neutralCount === colors.length) {
    notes.push("Coordinated neutral palette");
  } else if (neutralCount > 0) {
    notes.push("Balanced with neutral tones");
  }
  if (outfit.score >= 85) {
    notes.push("Strong color harmony");
  }
  return notes;
}

export default function Suggestions() {
  const [params] = useSearchParams();
  const occasion = params.get("occasion");
  const season = params.get("season");
  const [refreshSeed, setRefreshSeed] = useState(0);
  const requestKey = `${occasion || ""}|${season || ""}|${refreshSeed}`;
  const [state, setState] = useState({ key: "", outfits: null, error: "" });

  useEffect(() => {
    if (!occasion) return;
    let cancelled = false;
    getOutfits(occasion, season)
      .then((res) => {
        if (!cancelled) setState({ key: requestKey, outfits: res.data, error: "" });
      })
      .catch((err) => {
        if (!cancelled) setState({ key: requestKey, outfits: null, error: errorMessage(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [occasion, season, requestKey]);

  const isCurrent = state.key === requestKey;
  const loading = Boolean(occasion) && !isCurrent;
  const outfits = !occasion ? [] : isCurrent ? state.outfits : null;
  const error = !occasion ? "Please select an occasion first." : isCurrent ? state.error : "";
  const occasionLabel = OCCASION_LABELS[occasion?.toLowerCase()] || occasion || "Outfits";

  return (
    <div className="sw-container sw-page">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <Link to="/occasion" className="d-inline-flex align-items-center gap-1 mb-2" style={{ fontSize: "0.86rem", fontWeight: 500 }}>
            &larr; Change occasion
          </Link>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <h1 className="sw-page-title">{occasionLabel} looks</h1>
            {season && <span className="sw-chip sw-chip-accent">{season}</span>}
          </div>
          <p className="sw-page-subtitle">
            Ranked by color harmony and style cohesion from your wardrobe.
          </p>
        </div>

        {occasion && (
          <button
            type="button"
            className="sw-btn sw-btn-secondary"
            disabled={loading}
            onClick={() => setRefreshSeed((n) => n + 1)}
          >
            {loading ? "Shuffling..." : "Regenerate looks"}
          </button>
        )}
      </div>

      {error && <div className="sw-alert sw-alert-danger">{error}</div>}

      {loading && (
        <div className="sw-outfit-card">
          <div className="sw-outfit-header">
            <div className="sw-skeleton" style={{ height: 22, width: 140 }} />
            <div className="sw-skeleton" style={{ height: 22, width: 110 }} />
          </div>
          <div className="p-4">
            <div className="sw-clothing-grid">
              {[0, 1, 2].map((n) => (
                <div key={n} className="sw-skeleton" style={{ aspectRatio: "4 / 5" }} />
              ))}
            </div>
          </div>
        </div>
      )}

      {outfits && outfits.length === 0 && !error && (
        <div className="sw-empty">
          <h2 className="sw-empty-title">No outfits found for {occasionLabel}</h2>
          <p className="sw-empty-text">
            Add at least a Top and a Bottom (or a Dress) matching this occasion&apos;s style
            {season ? ` for ${season} or All seasons` : ""}, then try again.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link to="/add" className="sw-btn sw-btn-primary">Add clothes</Link>
            <Link to="/occasion" className="sw-btn sw-btn-secondary">Try another occasion</Link>
          </div>
        </div>
      )}

      {outfits &&
        outfits.map((outfit, index) => {
          const notes = describeOutfit(outfit);
          const uniqueColors = [...new Set(outfit.items.map((i) => i.color))];
          return (
            <section className="sw-outfit-card" key={`${refreshSeed}-${index}`}>
              <div className="sw-outfit-header">
                <div className="d-flex flex-wrap align-items-center gap-3">
                  <h2 className="sw-display mb-0" style={{ fontSize: "1.65rem" }}>
                    Look {index + 1}
                  </h2>
                  <div className="d-flex align-items-center gap-1" aria-label="Outfit color palette">
                    {uniqueColors.map((c) => {
                      const meta = getColorMeta(c);
                      return (
                        <span
                          key={c}
                          title={meta.label}
                          className={`sw-swatch ${meta.light ? "sw-swatch-light" : ""}`}
                          style={{ width: 14, height: 14, backgroundColor: meta.hex }}
                        />
                      );
                    })}
                  </div>
                  <div className="d-flex flex-wrap gap-1">
                    {notes.map((note) => (
                      <span key={note} className="sw-chip">{note}</span>
                    ))}
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <div className="sw-score-meter" aria-hidden="true">
                    <div
                      className="sw-score-fill"
                      style={{ width: `${Math.min(100, Math.max(0, outfit.score))}%` }}
                    />
                  </div>
                  <span className="sw-chip sw-chip-accent sw-tabular" style={{ fontWeight: 600 }}>
                    {outfit.score}% match
                  </span>
                </div>
              </div>

              <div className="p-3 p-md-4">
                <div className="sw-clothing-grid">
                  {outfit.items.map((item) => (
                    <ClothingCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            </section>
          );
        })}
    </div>
  );
}
