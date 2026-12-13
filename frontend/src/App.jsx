import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Upload from "./pages/Upload.jsx";
import Assets from "./pages/Assets.jsx";
import Blockchain from "./pages/Blockchain.jsx";
import Verify from "./pages/Verify.jsx";
import Admin from "./pages/Admin.jsx";
import Profile from "./pages/Profile.jsx";

// Pages that need a logged-in user
function Protected({ children }) {
  return localStorage.getItem("token") ? children : <Navigate to="/login" />;
}

export default function App() {
  const navigate = useNavigate();
  const loggedIn = !!localStorage.getItem("token");
  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar navbar-expand navbar-dark navbar-ledger px-3">
        <Link className="navbar-brand" to="/">Ownership Ledger</Link>
        <div className="navbar-nav ms-auto">
          <Link className="nav-link" to="/">Home</Link>
          <Link className="nav-link" to="/about">About</Link>
          {loggedIn ? (
            <>
              <Link className="nav-link" to="/upload">Upload</Link>
              <Link className="nav-link" to="/assets">My Assets</Link>
              <Link className="nav-link" to="/verify">Verify</Link>
              <Link className="nav-link" to="/admin">Admin</Link>
              <Link className="nav-link" to="/profile">Profile</Link>
          
              <button className="btn btn-sm btn-outline-light ms-2"
                      onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link className="nav-link" to="/login">Login</Link>
              <Link className="nav-link" to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>
      <div className="container py-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/upload" element={<Protected><Upload /></Protected>} />
          <Route path="/assets" element={<Protected><Assets /></Protected>} />
          <Route path="/blockchain/:id" element={<Protected><Blockchain /></Protected>} />
          <Route path="/verify" element={<Protected><Verify /></Protected>} />
          <Route path="/admin" element={<Protected><Admin /></Protected>} />
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
        </Routes>
      </div>
    </>
  );
}