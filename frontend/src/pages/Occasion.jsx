import { useState } from "react";
import { useNavigate } from "react-router-dom";

const OCCASIONS = [
  { value: "work", label: "Work", hint: "Formal & smart casual", img: "/occasions/work.jpg" },
  { value: "party", label: "Party", hint: "Evening & elevated casual", img: "/occasions/party.jpg" },
  { value: "university", label: "University", hint: "Relaxed everyday casual", img: "/occasions/university.jpg" },
  { value: "wedding", label: "Wedding", hint: "Celebration & formal", img: "/categories/dress.jpg" },
  { value: "casual", label: "Casual outing", hint: "Effortless weekend", img: "/categories/top.jpg" },
  { value: "sport", label: "Sport", hint: "Activewear & sneakers", img: "/occasions/sport.jpg" },
  { value: "formal", label: "Formal event", hint: "Black-tie & tailored", img: "/editorial/hero-main.jpg" },
];

const SEASON_OPTIONS = [
  { value: "", label: "Any season" },
  { value: "Spring", label: "Spring" },
  { value: "Summer", label: "Summer" },
  { value: "Autumn", label: "Autumn" },
  { value: "Winter", label: "Winter" },
];

export default function Occasion() {
  const [occasion, setOccasion] = useState("work");
  const [season, setSeason] = useState("");
  const [temperature, setTemperature] = useState("");
  const navigate = useNavigate();

  const handleGo = () => {
    if (!occasion) return;
    const params = new URLSearchParams({ occasion });
    if (season) params.set("season", season);
    if (temperature !== "") params.set("temperature", temperature);
    navigate(`/suggestions?${params.toString()}`);
  };

  return (
    <div className="sw-container sw-page">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <h1 className="sw-page-title">Plan an outfit</h1>
          <p className="sw-page-subtitle">
            Pick the occasion, season, and optional temperature. Outerwear is layered automatically
            in autumn, winter, or under 16°C—and skipped in summer or above 25°C.
          </p>
        </div>
        <button
          type="button"
          className="sw-btn sw-btn-primary sw-btn-lg"
          disabled={!occasion}
          onClick={handleGo}
        >
          Generate outfits
        </button>
      </div>

      <section className="mb-5">
        <span className="sw-label mb-3">Choose an occasion</span>
        <div className="sw-occasion-grid">
          {OCCASIONS.map((o) => {
            const isSelected = occasion === o.value;
            return (
              <button
                type="button"
                key={o.value}
                className={`sw-occasion-photo-card ${isSelected ? "selected" : ""}`}
                aria-pressed={isSelected}
                onClick={() => setOccasion(o.value)}
              >
                <img src={o.img} alt={o.label} loading="lazy" />
                <div className="sw-occasion-scrim" aria-hidden="true" />
                {isSelected && <span className="sw-occasion-check">Selected</span>}
                <div className="sw-occasion-caption">
                  <span style={{ fontWeight: 500, fontSize: "1.1rem", color: "#ffffff" }}>
                    {o.label}
                  </span>
                  <span style={{ fontSize: "var(--step-small)", color: "var(--sw-ink-secondary)" }}>
                    {o.hint}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="sw-panel sw-panel-pad">
        <div className="row g-4 align-items-end">
          <div className="col-lg-7">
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
          </div>

          <div className="col-sm-6 col-lg-3">
            <label className="sw-label" htmlFor="occasion-temp">
              Temperature °C (optional)
            </label>
            <input
              id="occasion-temp"
              type="number"
              className="sw-input"
              placeholder="e.g. 14"
              min="-20"
              max="50"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
            />
          </div>

          <div className="col-sm-6 col-lg-2">
            <button
              type="button"
              className="sw-btn sw-btn-primary w-100"
              disabled={!occasion}
              onClick={handleGo}
            >
              Generate
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
