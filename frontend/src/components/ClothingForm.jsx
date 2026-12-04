import { useEffect, useMemo, useState } from "react";
import { getCategories } from "../services/clothesService";

const COLORS = ["black", "white", "gray", "beige", "navy", "brown", "blue",
                "red", "green", "yellow", "pink", "orange", "purple"];
const SEASONS = ["All", "Spring", "Summer", "Autumn", "Winter"];
const STYLES = ["Casual", "Formal", "Sport", "Elegant"];

export default function ClothingForm({ initial, currentImage, onSubmit, submitLabel, imageRequired, loading }) {
  const [form, setForm] = useState({
    name: "", categoryId: "", type: "", color: "", season: "", style: "",
    ...initial,
  });
  const [image, setImage] = useState(null);
  const [categories, setCategories] = useState([]);
  const previewUrl = useMemo(() => (image ? URL.createObjectURL(image) : null), [image]);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (image) data.append("image", image);
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit}>
      {currentImage && !image && (
        <img src={currentImage} alt="current" className="img-thumbnail mb-3" style={{ maxHeight: 200 }} />
      )}
      {previewUrl && (
        <img src={previewUrl} alt="preview" className="img-thumbnail mb-3" style={{ maxHeight: 200 }} />
      )}
      <div className="mb-3">
        <label className="form-label">Picture {imageRequired ? "" : "(leave empty to keep the current one)"}</label>
        <input type="file" accept="image/*" className="form-control"
               onChange={(e) => setImage(e.target.files?.[0] || null)} required={imageRequired} />
      </div>
      <div className="mb-3">
        <label className="form-label">Name</label>
        <input name="name" className="form-control" value={form.name} onChange={handleChange} required />
      </div>
      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label">Category</label>
          <select name="categoryId" className="form-select" value={form.categoryId} onChange={handleChange} required>
            <option value="">Choose...</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="col-md-6 mb-3">
          <label className="form-label">Type (T-shirt, Jeans...)</label>
          <input name="type" className="form-control" value={form.type} onChange={handleChange} />
        </div>
      </div>
      <div className="row">
        <div className="col-md-4 mb-3">
          <label className="form-label">Color</label>
          <select name="color" className="form-select" value={form.color} onChange={handleChange} required>
            <option value="">Choose...</option>
            {COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="col-md-4 mb-3">
          <label className="form-label">Season</label>
          <select name="season" className="form-select" value={form.season} onChange={handleChange} required>
            <option value="">Choose...</option>
            {SEASONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="col-md-4 mb-3">
          <label className="form-label">Style</label>
          <select name="style" className="form-select" value={form.style} onChange={handleChange} required>
            <option value="">Choose...</option>
            {STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <button className="btn btn-dark w-100" disabled={loading}>
        {loading ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}