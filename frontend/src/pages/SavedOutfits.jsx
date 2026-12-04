import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ClothingCard from "../components/ClothingCard";
import ConfirmModal from "../components/ConfirmModal";
import { deleteSavedOutfit, getSavedOutfits } from "../services/clothesService";
import { errorMessage } from "../services/api";
import { getColorMeta } from "../utils/colors";

const OCCASION_LABELS = {
  university: "University",
  work: "Work",
  party: "Party",
  wedding: "Wedding",
  casual: "Casual outing",
  sport: "Sport",
  formal: "Formal event",
};

export default function SavedOutfits() {
  const [outfits, setOutfits] = useState(null);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getSavedOutfits()
      .then((res) => {
        if (!cancelled) setOutfits(res.data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(errorMessage(err));
          setOutfits([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteSavedOutfit(pendingDelete.id);
      setOutfits((prev) => (prev ? prev.filter((o) => o.id !== pendingDelete.id) : []));
      setPendingDelete(null);
    } catch (err) {
      setError(errorMessage(err));
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="sw-container sw-page">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <h1 className="sw-page-title">Saved outfits</h1>
          <p className="sw-page-subtitle">
            {outfits === null
              ? "Loading your saved looks..."
              : `${outfits.length} saved ${outfits.length === 1 ? "look" : "looks"}`}
          </p>
        </div>
        <Link to="/occasion" className="sw-btn sw-btn-primary">
          Generate new outfits
        </Link>
      </div>

      {error && <div className="sw-alert sw-alert-danger">{error}</div>}

      {outfits === null ? (
        <div className="sw-outfit-card">
          <div className="sw-outfit-header">
            <div className="sw-skeleton" style={{ height: 22, width: 180 }} />
            <div className="sw-skeleton" style={{ height: 22, width: 100 }} />
          </div>
          <div className="p-4">
            <div className="sw-clothing-grid">
              {[0, 1, 2].map((n) => (
                <div key={n} className="sw-skeleton" style={{ aspectRatio: "4 / 5" }} />
              ))}
            </div>
          </div>
        </div>
      ) : outfits.length === 0 ? (
        <div className="sw-empty">
          <h2 className="sw-empty-title">No saved outfits yet</h2>
          <p className="sw-empty-text">
            Generate outfit suggestions for an occasion and save your favorite combinations to revisit them anytime.
          </p>
          <Link to="/occasion" className="sw-btn sw-btn-primary">
            Explore outfit ideas
          </Link>
        </div>
      ) : (
        outfits.map((outfit) => {
          const occasionLabel = OCCASION_LABELS[outfit.occasion] || outfit.occasion;
          const uniqueColors = [...new Set(outfit.items.map((i) => i.color))];
          return (
            <section className="sw-outfit-card" key={outfit.id}>
              <div className="sw-outfit-header">
                <div className="d-flex flex-wrap align-items-center gap-3">
                  <h2 className="sw-display mb-0" style={{ fontSize: "1.65rem" }}>
                    {outfit.name}
                  </h2>
                  <div className="d-flex align-items-center gap-1" aria-label="Outfit palette">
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
                  <span className="sw-chip">{occasionLabel}</span>
                  {outfit.season && <span className="sw-chip">{outfit.season}</span>}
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
                  <button
                    type="button"
                    className="sw-btn sw-btn-danger-soft sw-btn-sm"
                    onClick={() => setPendingDelete(outfit)}
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="p-3 p-md-4">
                {outfit.items.length === 0 ? (
                  <p className="mb-0" style={{ color: "var(--sw-ink-muted)", fontSize: "0.9rem" }}>
                    The clothing items in this saved outfit were deleted from your wardrobe.
                  </p>
                ) : (
                  <div className="sw-clothing-grid">
                    {outfit.items.map((item) => (
                      <ClothingCard key={item.id} item={item} />
                    ))}
                  </div>
                )}
              </div>
            </section>
          );
        })
      )}

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Remove saved outfit?"
        message={
          pendingDelete
            ? `"${pendingDelete.name}" will be removed from your saved outfits. Your clothing items will remain in your wardrobe.`
            : ""
        }
        confirmLabel="Remove outfit"
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
