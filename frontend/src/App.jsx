import { Link, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Wardrobe from "./pages/Wardrobe";
import AddItem from "./pages/AddItem";
import EditItem from "./pages/EditItem";
import Occasion from "./pages/Occasion";
import Suggestions from "./pages/Suggestions";
import SavedOutfits from "./pages/SavedOutfits";
import Profile from "./pages/Profile";

const protect = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

function NotFound() {
  return (
    <div className="sw-container sw-page">
      <div className="sw-empty">
        <h1 className="sw-empty-title">Page not found</h1>
        <p className="sw-empty-text">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="sw-btn sw-btn-primary">Back to home</Link>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const hideCompactFooter =
    location.pathname === "/" ||
    location.pathname === "/login" ||
    location.pathname === "/register";

  return (
    <div className="sw-app">
      <Navbar />
      <main className="sw-main sw-page-enter" key={location.pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={protect(<Dashboard />)} />
          <Route path="/wardrobe" element={protect(<Wardrobe />)} />
          <Route path="/add" element={protect(<AddItem />)} />
          <Route path="/edit/:id" element={protect(<EditItem />)} />
          <Route path="/occasion" element={protect(<Occasion />)} />
          <Route path="/suggestions" element={protect(<Suggestions />)} />
          <Route path="/saved-outfits" element={protect(<SavedOutfits />)} />
          <Route path="/profile" element={protect(<Profile />)} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!hideCompactFooter && (
        <footer className="sw-footer-compact">
          <div className="sw-container d-flex flex-wrap justify-content-between gap-2">
            <span>Smart Wardrobe</span>
            <span>Digital closet &amp; color-harmony outfit planner</span>
          </div>
        </footer>
      )}
    </div>
  );
}
