import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ClothingCard from "../components/ClothingCard";
import ConfirmModal from "../components/ConfirmModal";
import { deleteClothing, getCategories, getClothes } from "../services/clothesService";
import { errorMessage } from "../services/api";
import { COLOR_LIST, COLOR_SWATCHES, SEASONS, STYLES } from "../utils/colors";

export default function Wardrobe() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "";

  const [items, setItems] = useState(null);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    category: initialCategory,
    color: "",
    season: "",
    style: "",
  });
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getCategories()
      .then((res) => {
        if (!cancelled) setCategories(res.data);
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    getClothes(filters)
      .then((res) => {
        if (!cancelled) {
          setItems(res.data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(errorMessage(err));
          setItems([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [filters]);

  const handleFilter = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    if (name === "category" && searchParams.has("category")) {
      const next = new URLSearchParams(searchParams);
      if (value) next.set("category", value);
      else next.delete("category");
      setSearchParams(next, { replace: true });
    }
  };

  const hasActiveFilters = Boolean(
    search.trim() || filters.category || filters.color || filters.season || filters.style
  );

  const clearAll = () => {
    setSearch("");
    setFilters({ category: "", color: "", season: "", style: "" });
    if (searchParams.has("category")) {
      setSearchParams({}, { replace: true });
    }
  };

  const visibleItems = useMemo(() => {
    if (!items) return [];
    const term = search.trim().toLowerCase();
    if (!term) return items;
    return items.filter(
      (i) =>
        i.name.toLowerCase().includes(term) ||
        (i.type && i.type.toLowerCase().includes(term))
    );
  }, [items, search]);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteClothing(pendingDelete.id);
      setItems((prev) => (prev ? prev.filter((i) => i.id !== pendingDelete.id) : []));
      setPendingDelete(null);
    } catch (err) {
      setError(errorMessage(err));
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="sw-container sw-page">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <h1 className="sw-page-title">My wardrobe</h1>
          <p className="sw-page-subtitle">
            {items === null
              ? "Loading your pieces..."
              : `${visibleItems.length} ${visibleItems.length === 1 ? "piece" : "pieces"} shown`}
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {hasActiveFilters && (
            <button type="button" className="sw-btn sw-btn-secondary" onClick={clearAll}>
              Clear filters
            </button>
          )}
          <Link to="/add" className="sw-btn sw-btn-accent">+ Add item</Link>
        </div>
      </div>

      {error && <div className="sw-alert sw-alert-danger">{error}</div>}

      <div className="sw-toolbar" role="search" aria-label="Filter wardrobe">
        <div className="sw-toolbar-search">
          <input
            type="search"
            className="sw-input"
            placeholder="Search by name or type..."
            aria-label="Search clothing by name or type"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          name="category"
          aria-label="Filter by category"
          className="sw-select"
          value={filters.category}
          onChange={handleFilter}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>

        <select
          name="color"
          aria-label="Filter by color"
          className="sw-select"
          value={filters.color}
          onChange={handleFilter}
        >
          <option value="">All colors</option>
          {COLOR_LIST.map((c) => (
            <option key={c} value={c}>{COLOR_SWATCHES[c].label}</option>
          ))}
        </select>

        <select
          name="season"
          aria-label="Filter by season"
          className="sw-select"
          value={filters.season}
          onChange={handleFilter}
        >
          <option value="">All seasons</option>
          {SEASONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          name="style"
          aria-label="Filter by style"
          className="sw-select"
          value={filters.style}
          onChange={handleFilter}
        >
          <option value="">All styles</option>
          {STYLES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {items === null ? (
        <div className="sw-clothing-grid">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="sw-panel" style={{ overflow: "hidden" }}>
              <div className="sw-skeleton" style={{ aspectRatio: "4 / 5", borderRadius: 0 }} />
              <div className="p-3">
                <div className="sw-skeleton mb-2" style={{ height: 16, width: "68%" }} />
                <div className="sw-skeleton" style={{ height: 12, width: "42%" }} />
              </div>
            </div>
          ))}
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="sw-empty">
          <h2 className="sw-empty-title">
            {hasActiveFilters ? "No matching pieces" : "Your wardrobe is empty"}
          </h2>
          <p className="sw-empty-text">
            {hasActiveFilters
              ? "Try broadening your search or clearing one of the active filters."
              : "Upload your first clothing item to start building outfit combinations."}
          </p>
          {hasActiveFilters ? (
            <button type="button" className="sw-btn sw-btn-secondary" onClick={clearAll}>
              Reset filters
            </button>
          ) : (
            <Link to="/add" className="sw-btn sw-btn-primary">
              Add a clothing item
            </Link>
          )}
        </div>
      ) : (
        <div className="sw-clothing-grid">
          {visibleItems.map((item) => (
            <ClothingCard
              key={item.id}
              item={item}
              actions={
                <>
                  <Link to={`/edit/${item.id}`} className="sw-btn sw-btn-secondary sw-btn-sm">
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="sw-btn sw-btn-danger-soft sw-btn-sm"
                    onClick={() => setPendingDelete(item)}
                  >
                    Delete
                  </button>
                </>
              }
            />
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete clothing item?"
        message={
          pendingDelete
            ? `"${pendingDelete.name}" and its photo will be permanently removed from your wardrobe.`
            : ""
        }
        confirmLabel="Delete item"
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
