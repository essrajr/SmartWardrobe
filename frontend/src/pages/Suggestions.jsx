import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ClothingCard from "../components/ClothingCard";
import { getOutfits } from "../services/clothesService";
import { errorMessage } from "../services/api";

export default function Suggestions() {
  const [params] = useSearchParams();
  const occasion = params.get("occasion");
  const season = params.get("season");
  const requestKey = `${occasion || ""}|${season || ""}`;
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
  const outfits = !occasion ? [] : isCurrent ? state.outfits : null;
  const error = !occasion ? "Please select an occasion first." : isCurrent ? state.error : "";

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Outfits for: {occasion}</h2>
        <Link to="/occasion" className="btn btn-outline-dark">Change occasion</Link>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {outfits === null && !error && <p>Loading...</p>}
      {outfits && outfits.length === 0 && (
        <div className="alert alert-warning">
          No outfit found. Add a top and a bottom (or a dress) matching this occasion's style, then try again.
          <div className="mt-2"><Link to="/add" className="btn btn-dark btn-sm">Add clothes</Link></div>
        </div>
      )}
      {outfits && outfits.map((outfit, index) => (
        <div className="card shadow-sm mb-4" key={index}>
          <div className="card-header bg-white">
            <strong>Outfit {index + 1}</strong>
            <span className="badge bg-success ms-2">Match score: {outfit.score}</span>
          </div>
          <div className="card-body">
            <div className="row g-3">
              {outfit.items.map((item) => (
                <div className="col-6 col-md-3" key={item.id}>
                  <ClothingCard item={item} />
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}