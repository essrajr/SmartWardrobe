import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ClothingForm from "../components/ClothingForm";
import { getClothing, updateClothing } from "../services/clothesService";
import { API_URL, errorMessage } from "../services/api";

export default function EditItem() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    getClothing(id)
      .then((res) => {
        if (!cancelled) setItem(res.data);
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSubmit = async (data) => {
    setError("");
    setLoading(true);
    try {
      await updateClothing(id, data);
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
          <h1 className="sw-page-title">Edit clothing item</h1>
          <p className="sw-page-subtitle">
            Update tags or replace the photo for this piece.
          </p>
        </div>

        <div className="sw-panel sw-panel-pad">
          {error && <div className="sw-alert sw-alert-danger">{error}</div>}
          {!item && !error && (
            <div className="row g-4">
              <div className="col-md-5">
                <div className="sw-skeleton" style={{ aspectRatio: "4 / 5" }} />
              </div>
              <div className="col-md-7 d-flex flex-column gap-3">
                <div className="sw-skeleton" style={{ height: 42 }} />
                <div className="sw-skeleton" style={{ height: 42 }} />
                <div className="sw-skeleton" style={{ height: 96 }} />
                <div className="sw-skeleton" style={{ height: 44 }} />
              </div>
            </div>
          )}
          {item && (
            <ClothingForm
              initial={{
                name: item.name,
                categoryId: item.categoryId,
                type: item.type || "",
                color: item.color,
                season: item.season,
                style: item.style,
              }}
              currentImage={API_URL + item.imageUrl}
              onSubmit={handleSubmit}
              submitLabel="Save changes"
              loading={loading}
            />
          )}
        </div>
      </div>
    </div>
  );
}
