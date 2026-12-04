import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ClothingForm from "../components/ClothingForm";
import { addClothing } from "../services/clothesService";
import { errorMessage } from "../services/api";

export default function AddItem() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    setError("");
    setLoading(true);
    try {
      await addClothing(data);
      navigate("/wardrobe");
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="sw-container sw-page">
      <div style={{ maxWidth: 880 }}>
        <Link to="/wardrobe" className="d-inline-flex align-items-center gap-1 mb-3" style={{ fontSize: "0.86rem", fontWeight: 500 }}>
          &larr; Back to wardrobe
        </Link>
        <div className="mb-4">
          <h1 className="sw-page-title">Add a clothing item</h1>
          <p className="sw-page-subtitle">
            Upload a clear photo and tag its details so the outfit generator can pair it accurately.
          </p>
        </div>

        <div className="sw-panel sw-panel-pad">
          {error && <div className="sw-alert sw-alert-danger">{error}</div>}
          <ClothingForm
            onSubmit={handleSubmit}
            submitLabel="Add to wardrobe"
            imageRequired
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}
