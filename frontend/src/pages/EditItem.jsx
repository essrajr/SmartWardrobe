import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
    getClothing(id)
      .then((res) => setItem(res.data))
      .catch((err) => setError(errorMessage(err)));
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
    <div className="container py-4" style={{ maxWidth: 640 }}>
      <h2 className="mb-4">Edit clothing item</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {!item && !error && <p>Loading...</p>}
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
  );
}