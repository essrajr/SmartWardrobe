import { useState } from "react";
import { useNavigate } from "react-router-dom";

const OCCASIONS = [
  { value: "university", label: "University" },
  { value: "work", label: "Work" },
  { value: "party", label: "Party" },
  { value: "wedding", label: "Wedding" },
  { value: "casual", label: "Casual outing" },
  { value: "sport", label: "Sport" },
  { value: "formal", label: "Formal event" },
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
    <div className="container py-4" style={{ maxWidth: 640 }}>
      <h2 className="mb-4">Choose an occasion</h2>
      <div className="row g-2 mb-4">
        {OCCASIONS.map((o) => (
          <div className="col-6 col-md-4" key={o.value}>
            <button
              className={`btn w-100 ${occasion === o.value ? "btn-dark" : "btn-outline-dark"}`}
              onClick={() => setOccasion(o.value)}
            >
              {o.label}
            </button>
          </div>
        ))}
      </div>
      <div className="mb-4">
        <label className="form-label">Season (optional)</label>
        <select className="form-select" value={season} onChange={(e) => setSeason(e.target.value)}>
          <option value="">Any season</option>
          {["Spring", "Summer", "Autumn", "Winter"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <button className="btn btn-dark btn-lg w-100" disabled={!occasion} onClick={handleGo}>
        Generate outfits
      </button>
    </div>
  );
}