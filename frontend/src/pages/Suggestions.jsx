import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ClothingCard from "../components/ClothingCard";
import { getOutfits, saveOutfit } from "../services/clothesService";
import { API_URL, errorMessage } from "../services/api";
import { getColorMeta } from "../utils/colors";

const NEUTRALS = new Set(["black", "white", "gray", "grey", "beige", "navy", "denim", "brown"]);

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
  return notes;
}

function splitLeadPiece(items) {
  if (!items || items.length === 0) return { lead: null, rest: [] };
  const priority = ["dress", "outerwear", "top"];
  let leadIndex = 0;
  for (const cat of priority) {
    const idx = items.findIndex((i) => (i.category || "").toLowerCase() === cat);
    if (idx !== -1) {
      leadIndex = idx;
      break;
    }
  }
  return {
    lead: items[leadIndex],
    rest: items.filter((_, idx) => idx !== leadIndex),
  };
}

export default function Suggestions() {
  const [params] = useSearchParams();
  const occasion = params.get("occasion");
  const season = params.get("season");
  const temperature = params.get("temperature");
  const [refreshState, setRefreshState] = useState({ seed: 0, exclude: "" });
  const requestKey = `${occasion || ""}|${season || ""}|${temperature || ""}|${refreshState.seed}|${refreshState.exclude}`;
  const [state, setState] = useState({ key: "", outfits: null, error: "" });

  const [namingIndex, setNamingIndex] = useState(null);
  const [outfitName, setOutfitName] = useState("");
  const [savingIndex, setSavingIndex] = useState(null);
  const [savedKeys, setSavedKeys] = useState({});
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!occasion) return;
    let cancelled = false;
    const extra = {};
    if (refreshState.exclude) extra.exclude = refreshState.exclude;
    if (temperature) extra.temperature = temperature;
    getOutfits(occasion, season, extra)
      .then((res) => {
        if (!cancelled) setState({ key: requestKey, outfits: res.data, error: "" });
      })
      .catch((err) => {
        if (!cancelled) setState({ key: requestKey, outfits: null, error: errorMessage(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [occasion, season, temperature, refreshState.exclude, requestKey]);

  const isCurrent = state.key === requestKey;
  const loading = Boolean(occasion) && !isCurrent;
  const rawOutfits = !occasion ? [] : isCurrent ? state.outfits : null;
  const outfits = rawOutfits ? rawOutfits.filter((o) => o.items && o.items.length > 0) : null;
  const missingWarnings = rawOutfits
    ? rawOutfits.filter((o) => !o.items || o.items.length === 0).flatMap((o) => o.warnings || [])
    : [];
  const error = !occasion ? "Please select an occasion first." : isCurrent ? state.error : "";
  const occasionLabel = OCCASION_LABELS[occasion?.toLowerCase()] || occasion || "Outfits";

  const openSaveForm = (index) => {
    setSaveError("");
    setNamingIndex(index);
    setOutfitName(`${occasionLabel} look ${index + 1}`);
  };

  const handleSaveOutfit = async (e, outfit, index, outfitKey) => {
    e.preventDefault();
    if (!outfitName.trim()) return;
    setSaveError("");
    setSavingIndex(index);
    try {
      await saveOutfit({
        name: outfitName.trim(),
        occasion,
        season: season || null,
        score: outfit.score,
        itemIds: outfit.items.map((i) => i.id),
      });
      setSavedKeys((prev) => ({ ...prev, [outfitKey]: true }));
      setNamingIndex(null);
      setOutfitName("");
    } catch (err) {
      setSaveError(errorMessage(err));
    } finally {
      setSavingIndex(null);
    }
  };

  return (
    <div className="sw-container sw-page">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <Link to="/occasion" className="d-inline-flex align-items-center gap-1 mb-2" style={{ fontSize: "var(--step-small)", fontWeight: 500 }}>
            &larr; Change occasion
          </Link>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <h1 className="sw-page-title">{occasionLabel} lookbook</h1>
            {season && <span className="sw-chip sw-chip-accent">{season}</span>}
            {temperature && <span className="sw-chip sw-tabular">{temperature}°C</span>}
          </div>
          <p className="sw-page-subtitle">
            Curated combinations scored across color harmony, formality, season fit, style, patterns, and freshness.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Link to="/saved-outfits" className="sw-btn sw-btn-secondary">
            Saved outfits
          </Link>
          {occasion && (
            <button
              type="button"
              className="sw-btn sw-btn-primary"
              disabled={loading}
              onClick={() => {
                setNamingIndex(null);
                setSaveError("");
                const firstSig = outfits?.[0]?.signature || "";
                setRefreshState((prev) => ({ seed: prev.seed + 1, exclude: firstSig }));
              }}
            >
              {loading ? "Shuffling..." : "Regenerate looks"}
            </button>
          )}
        </div>
      </div>

      {error && <div className="sw-alert sw-alert-danger">{error}</div>}
      {saveError && <div className="sw-alert sw-alert-danger">{saveError}</div>}

      {loading && (
        <div className="sw-lookbook-spread">
          <div className="sw-lookbook-spread-head">
            <div className="sw-skeleton" style={{ height: 26, width: 160 }} />
            <div className="sw-skeleton" style={{ height: 26, width: 120 }} />
          </div>
          <div className="sw-collage-grid">
            <div className="sw-skeleton" style={{ minHeight: 380 }} />
            <div className="sw-collage-subgrid">
              <div className="sw-skeleton" style={{ aspectRatio: "3 / 4" }} />
              <div className="sw-skeleton" style={{ aspectRatio: "3 / 4" }} />
            </div>
          </div>
        </div>
      )}

      {outfits && outfits.length === 0 && !error && (
        <div className="sw-empty">
          <h2 className="sw-empty-title">No outfits found for {occasionLabel}</h2>
          {missingWarnings.length > 0 ? (
            <div className="d-flex flex-column align-items-center gap-1 mb-4">
              {missingWarnings.map((w) => (
                <p key={w} className="sw-empty-text mb-0">{w}</p>
              ))}
            </div>
          ) : (
            <p className="sw-empty-text">
              Add at least a Top, a Bottom (or a Dress/Jumpsuit), and a pair of Shoes matching this occasion
              {season ? ` for ${season} or All seasons` : ""}, then try again.
            </p>
          )}
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link to="/add" className="sw-btn sw-btn-primary">Add clothes</Link>
            <Link to="/occasion" className="sw-btn sw-btn-secondary">Try another occasion</Link>
          </div>
        </div>
      )}

      {outfits &&
        outfits.map((outfit, index) => {
          const notes = describeOutfit(outfit);
          const warnings = outfit.warnings || [];
          const uniqueColors = [...new Set(outfit.items.map((i) => i.color))];
          const outfitKey = outfit.signature || outfit.items.map((i) => i.id).sort((a, b) => a - b).join("-");
          const isSaved = Boolean(savedKeys[outfitKey]);
          const isNaming = namingIndex === index;
          const { lead, rest } = splitLeadPiece(outfit.items);
          const leadColor = lead ? getColorMeta(lead.color) : null;

          return (
            <section className="sw-lookbook-spread" key={`${refreshState.seed}-${index}`}>
              <div className="sw-lookbook-spread-head">
                <div className="d-flex flex-wrap align-items-center gap-3">
                  <h2 className="sw-serif mb-0" style={{ fontSize: "2rem", lineHeight: 1 }}>
                    Look {index + 1}
                  </h2>
                  <span style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>
                    {outfit.items.length} pieces
                  </span>
                  <div className="d-flex align-items-center gap-1" aria-label="Outfit color palette">
                    {uniqueColors.map((c) => {
                      const meta = getColorMeta(c);
                      return (
                        <span
                          key={c}
                          title={meta.label}
                          className={`sw-swatch ${meta.light ? "sw-swatch-light" : ""}`}
                          style={{ width: 15, height: 15, backgroundColor: meta.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <div className="sw-score-meter" aria-hidden="true">
                    <div
                      className="sw-score-fill"
                      style={{ width: `${Math.min(100, Math.max(0, outfit.score))}%` }}
                    />
                  </div>
                  <span className="sw-chip sw-chip-accent sw-tabular">
                    {outfit.score}% match
                  </span>
                  {isSaved ? (
                    <Link to="/saved-outfits" className="sw-btn sw-btn-ghost sw-btn-sm" style={{ color: "var(--sw-champagne-ink)" }}>
                      Saved &rarr; View
                    </Link>
                  ) : !isNaming ? (
                    <button
                      type="button"
                      className="sw-btn sw-btn-primary sw-btn-sm"
                      onClick={() => openSaveForm(index)}
                    >
                      Save look
                    </button>
                  ) : null}
                </div>
              </div>

              {isNaming && (
                <form
                  onSubmit={(e) => handleSaveOutfit(e, outfit, index, outfitKey)}
                  className="d-flex flex-wrap align-items-center gap-2 px-3 px-md-4 py-3"
                  style={{ background: "var(--sw-bg)", borderBottom: "1px solid var(--sw-line)" }}
                >
                  <input
                    className="sw-input"
                    style={{ maxWidth: 320 }}
                    placeholder="Name this outfit..."
                    aria-label="Outfit name"
                    value={outfitName}
                    onChange={(e) => setOutfitName(e.target.value)}
                    maxLength={100}
                    required
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="sw-btn sw-btn-primary sw-btn-sm"
                    disabled={savingIndex === index}
                  >
                    {savingIndex === index ? "Saving..." : "Confirm save"}
                  </button>
                  <button
                    type="button"
                    className="sw-btn sw-btn-ghost sw-btn-sm"
                    onClick={() => setNamingIndex(null)}
                  >
                    Cancel
                  </button>
                </form>
              )}

              {/* Magazine Collage Spread */}
              <div className="sw-collage-grid">
                {lead && (
                  <article className="sw-collage-hero-piece">
                    <div className="sw-collage-hero-media">
                      <img src={API_URL + lead.imageUrl} alt={lead.name} loading="lazy" />
                      <span className="sw-category-pill">{lead.category}</span>
                    </div>
                    <div className="p-3">
                      <h3 className="sw-clothing-name" style={{ fontSize: "1.1rem" }}>{lead.name}</h3>
                      <p className="sw-clothing-type">{lead.type || lead.category}</p>
                      <div className="sw-meta-row">
                        <span className="sw-chip">
                          <span
                            className={`sw-swatch ${leadColor.light ? "sw-swatch-light" : ""}`}
                            style={{ backgroundColor: leadColor.hex }}
                          />
                          {leadColor.label}
                        </span>
                        <span className="sw-chip">{lead.season}</span>
                        <span className="sw-chip sw-chip-accent">{lead.style}</span>
                      </div>
                    </div>
                  </article>
                )}

                <div className="d-flex flex-column justify-content-between gap-3">
                  <div className="sw-collage-subgrid">
                    {rest.map((item) => (
                      <div key={item.id} className="sw-panel-white p-2">
                        <ClothingCard item={item} />
                      </div>
                    ))}
                  </div>

                  <div className="sw-collage-notes">
                    <div className="d-flex flex-wrap gap-2">
                      {notes.map((note) => (
                        <span key={note} className="sw-chip">{note}</span>
                      ))}
                      {warnings.map((w) => (
                        <span key={w} className="sw-chip sw-chip-warn">{w}</span>
                      ))}
                    </div>
                    <span style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-muted)" }}>
                      {occasionLabel} curation
                    </span>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
    </div>
  );
}
