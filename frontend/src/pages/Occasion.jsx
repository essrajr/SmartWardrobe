import { useState } from "react";
import { useNavigate } from "react-router-dom";

const OCCASIONS = [
  { value: "university", label: "University", hint: "Relaxed everyday · Casual" },
  { value: "work", label: "Work", hint: "Polished office · Formal, Elegant" },
  { value: "party", label: "Party", hint: "Evening & social · Elegant, Casual" },
  { value: "wedding", label: "Wedding", hint: "Celebration · Formal, Elegant" },
  { value: "casual", label: "Casual outing", hint: "Coffee, errands · Casual" },
  { value: "sport", label: "Sport", hint: "Activewear · Sport" },
  { value: "formal", label: "Formal event", hint: "Gala, dinner · Formal, Elegant" },
];

const SEASON_OPTIONS = [
  { value: "", label: "Any season" },
  { value: "Spring", label: "Spring" },
  { value: "Summer", label: "Summer" },
  { value: "Autumn", label: "Autumn" },
  { value: "Winter", label: "Winter" },
];

export default function Occasion() {
  const [occasion, setOccasion] = useState("");
  const [season, setSeason] = useState("");
  const navigate = useNavigate();

  const handleGo = () => {
    const params = new URLSearchParams({ occasion });
    if (season) params.set("season", season);
    navigate(`/suggestions?${params.toString()}`);
  };

  return (
    <div className="sw-container sw-page">
      <div style={{ maxWidth: 820 }}>
        <div className="mb-4">
          <h1 className="sw-page-title">Plan an outfit</h1>
          <p className="sw-page-subtitle">
            Choose where you are headed and optionally filter by season. We will score
            combinations from your closet by color harmony and style.
          </p>
        </div>

        <section className="mb-4">
          <span className="sw-label mb-2">Occasion</span>
          <div className="sw-occasion-grid">
            {OCCASIONS.map((o) => {
              const isSelected = occasion === o.value;
              return (
                <button
                  type="button"
                  key={o.value}
                  className={`sw-occasion-card ${isSelected ? "selected" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => setOccasion(o.value)}
                >
                  <span style={{ fontWeight: 600, fontSize: "0.96rem" }}>{o.label}</span>
                  <span style={{ fontSize: "0.78rem", color: "var(--sw-ink-secondary)" }}>
                    {o.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mb-5">
          <span className="sw-label mb-2">Season (optional)</span>
          <div className="sw-season-pills">
            {SEASON_OPTIONS.map((opt) => {
              const isSelected = season === opt.value;
              return (
                <button
                  type="button"
                  key={opt.label}
                  className={`sw-season-pill ${isSelected ? "selected" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => setSeason(opt.value)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        <button
          type="button"
          className="sw-btn sw-btn-primary sw-btn-lg"
          disabled={!occasion}
          onClick={handleGo}
        >
          Generate outfit ideas
        </button>
      </div>
    </div>
  );
}
