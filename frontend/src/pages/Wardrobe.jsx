import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ClothingCard from "../components/ClothingCard";
import { deleteClothing, getCategories, getClothes } from "../services/clothesService";
import { errorMessage } from "../services/api";

export default function Wardrobe() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ category: "", color: "", season: "", style: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  useEffect(() => {
    getClothes(filters)
      .then((res) => setItems(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, [filters]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      await deleteClothing(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">My Wardrobe</h2>
        <Link to="/add" className="btn btn-dark">+ Add item</Link>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-2 mb-4">
        <div className="col-6 col-md-3">
          <select name="category" className="form-select" value={filters.category} onChange={handleFilter}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <div className="col-6 col-md-3">
          <select name="color" className="form-select" value={filters.color} onChange={handleFilter}>
            <option value="">All colors</option>
            {["black","white","gray","beige","navy","brown","blue","red","green","yellow","pink","orange","purple"]
              .map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="col-6 col-md-3">
          <select name="season" className="form-select" value={filters.season} onChange={handleFilter}>
            <option value="">All seasons</option>
            {["All","Spring","Summer","Autumn","Winter"].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="col-6 col-md-3">
          <select name="style" className="form-select" value={filters.style} onChange={handleFilter}>
            <option value="">All styles</option>
            {["Casual","Formal","Sport","Elegant"].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-muted">No clothing items found.</p>
      ) : (
        <div className="row g-3">
          {items.map((item) => (
            <div className="col-6 col-md-4 col-lg-3" key={item.id}>
              <ClothingCard
                item={item}
                actions={
                  <>
                    <Link to={`/edit/${item.id}`} className="btn btn-sm btn-outline-dark">Edit</Link>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(item.id)}>
                      Delete
                    </button>
                  </>
                }
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}