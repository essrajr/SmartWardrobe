import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getClothes } from "../services/clothesService";

export default function Dashboard() {
  const { user } = useAuth();
  const [count, setCount] = useState(null);

  useEffect(() => {
    getClothes()
      .then((res) => setCount(res.data.length))
      .catch(() => setCount(0));
  }, []);

  return (
    <div className="container py-4">
      <h2>Welcome, {user.firstName}!</h2>
      <div className="row mt-4 g-3">
        <div className="col-md-4">
          <div className="card text-center shadow-sm">
            <div className="card-body">
              <h6 className="text-muted">Clothing items</h6>
              <p className="display-5 mb-0">{count === null ? "..." : count}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm h-100">
            <div className="card-body d-flex flex-column justify-content-center gap-2">
              <Link to="/add" className="btn btn-dark">Add a clothing item</Link>
              <Link to="/wardrobe" className="btn btn-outline-dark">View my wardrobe</Link>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm h-100">
            <div className="card-body d-flex flex-column justify-content-center">
              <Link to="/occasion" className="btn btn-dark">Get outfit suggestions</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}