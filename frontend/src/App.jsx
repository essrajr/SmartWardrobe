import { Routes, Route } from "react-router-dom";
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
import Profile from "./pages/Profile";

const protect = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

export default function App() {
  return (
    <>
      <Navbar />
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
        <Route path="/profile" element={protect(<Profile />)} />
      </Routes>
    </>
  );
}