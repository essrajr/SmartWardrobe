import { API_URL } from "../services/api";

export default function ClothingCard({ item, actions }) {
  return (
    <div className="card h-100 shadow-sm">
      <img src={API_URL + item.imageUrl} alt={item.name} className="card-img-top clothing-img" />
      <div className="card-body">
        <h6 className="card-title mb-1">{item.name}</h6>
        <p className="small text-muted mb-2">{item.category}{item.type ? ` - ${item.type}` : ""}</p>
        <span className="badge bg-secondary me-1">{item.color}</span>
        <span className="badge bg-info text-dark me-1">{item.season}</span>
        <span className="badge bg-dark">{item.style}</span>
      </div>
      {actions && <div className="card-footer bg-white d-flex gap-2">{actions}</div>}
    </div>
  );
}