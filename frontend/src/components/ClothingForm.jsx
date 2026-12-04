import { useEffect, useMemo, useRef, useState } from "react";
import { getCategories } from "../services/clothesService";
import { COLOR_LIST, COLOR_SWATCHES, SEASONS, STYLES } from "../utils/colors";

export default function ClothingForm({
  initial,
  currentImage,
  onSubmit,
  submitLabel,
  imageRequired,
  loading,
}) {
  const [form, setForm] = useState({
    name: "",
    categoryId: "",
    type: "",
    color: "",
    season: "",
    style: "",
    ...initial,
  });
  const [image, setImage] = useState(null);
  const [categories, setCategories] = useState([]);
  const [validationError, setValidationError] = useState("");
  const fileInputRef = useRef(null);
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

  const handleChange = (e) => {
    setValidationError("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const selectField = (field, value) => {
    setValidationError("");
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (imageRequired && !image) {
      setValidationError("Please upload a photo of this clothing item.");
      return;
    }
    if (!form.color) {
      setValidationError("Please pick a primary color.");
      return;
    }
    if (!form.season || !form.style) {
      setValidationError("Please select both a season and a style.");
      return;
    }
    setValidationError("");
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (image) data.append("image", image);
    onSubmit(data);
  };

  const activeImage = previewUrl || currentImage;

  return (
    <form onSubmit={handleSubmit}>
      {validationError && <div className="sw-alert sw-alert-danger">{validationError}</div>}

      <div className="row g-4 align-items-start">
        <div className="col-md-5">
          <label className="sw-label" htmlFor="clothing-photo">
            Garment photo {imageRequired ? "" : "(optional)"}
          </label>
          <div
            className="sw-upload-zone"
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            {activeImage ? (
              <>
                <img src={activeImage} alt="Clothing preview" className="sw-upload-preview" />
                <span className="sw-upload-overlay">Click to replace photo</span>
              </>
            ) : (
              <div className="d-flex flex-column align-items-center gap-2">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: "var(--sw-ink-muted)" }} aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <strong style={{ fontSize: "0.9rem" }}>Upload a photo</strong>
                <span style={{ fontSize: "0.8rem", color: "var(--sw-ink-muted)" }}>
                  JPG, PNG or WebP up to 10 MB
                </span>
              </div>
            )}
          </div>
          <input
            id="clothing-photo"
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="visually-hidden"
            onChange={(e) => {
              setValidationError("");
              setImage(e.target.files?.[0] || null);
            }}
          />
          {!imageRequired && (
            <p className="mt-2 mb-0" style={{ fontSize: "0.8rem", color: "var(--sw-ink-muted)" }}>
              Leave untouched to keep the current photo.
            </p>
          )}
        </div>

        <div className="col-md-7">
          <div className="mb-3">
            <label className="sw-label" htmlFor="clothing-name">Item name</label>
            <input
              id="clothing-name"
              name="name"
              className="sw-input"
              placeholder="e.g. White linen button-down"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <label className="sw-label" htmlFor="clothing-category">Category</label>
              <select
                id="clothing-category"
                name="categoryId"
                className="sw-select"
                value={form.categoryId}
                onChange={handleChange}
                required
              >
                <option value="">Choose category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="col-sm-6">
              <label className="sw-label" htmlFor="clothing-type">Type (optional)</label>
              <input
                id="clothing-type"
                name="type"
                className="sw-input"
                placeholder="T-shirt, Jeans, Loafers..."
                value={form.type}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="mb-3">
            <span className="sw-label">Color</span>
            <div className="sw-swatch-grid">
              {COLOR_LIST.map((key) => {
                const swatch = COLOR_SWATCHES[key];
                const isSelected = form.color.toLowerCase() === key;
                return (
                  <button
                    type="button"
                    key={key}
                    className={`sw-swatch-option ${isSelected ? "selected" : ""}`}
                    onClick={() => selectField("color", key)}
                  >
                    <span
                      className={`sw-swatch ${swatch.light ? "sw-swatch-light" : ""}`}
                      style={{ backgroundColor: swatch.hex }}
                      aria-hidden="true"
                    />
                    {swatch.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-sm-6">
              <label className="sw-label" htmlFor="clothing-season">Season</label>
              <select
                id="clothing-season"
                name="season"
                className="sw-select"
                value={form.season}
                onChange={handleChange}
                required
              >
                <option value="">Choose season...</option>
                {SEASONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="col-sm-6">
              <label className="sw-label" htmlFor="clothing-style">Style</label>
              <select
                id="clothing-style"
                name="style"
                className="sw-select"
                value={form.style}
                onChange={handleChange}
                required
              >
                <option value="">Choose style...</option>
                {STYLES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" className="sw-btn sw-btn-primary sw-btn-lg w-100" disabled={loading}>
            {loading ? "Saving..." : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
