import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
    <div className="container py-4" style={{ maxWidth: 640 }}>
      <h2 className="mb-4">Add a clothing item</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <ClothingForm onSubmit={handleSubmit} submitLabel="Add to wardrobe" imageRequired loading={loading} />
    </div>
  );
}