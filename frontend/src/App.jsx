import {
  Navigate,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useLocation
} from "react-router-dom";

import { useState } from "react";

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

function Protected({ children }) {
  return localStorage.getItem("token")
    ? children
    : <Navigate to="/login" replace />;
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [photo, setPhoto] = useState(localStorage.getItem("profilePhoto"));

const handlePhoto = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please choose an image file.");
    return;
  }
  if (file.size > 1024 * 1024) {
    alert("Image must be smaller than 1 MB.");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    localStorage.setItem("profilePhoto", reader.result);
    setPhoto(reader.result);
  };
  reader.readAsDataURL(file);
};

  const loggedIn = !!localStorage.getItem("token");

  const closeMenu = () => setMenuOpen(false);

  const logout = () => {
    localStorage.removeItem("token");
    closeMenu();
    navigate("/login", { replace: true });
  };

  const navItems = [
    { to: "/", label: "Dashboard", icon: "▦", end: true },
    { to: "/assets", label: "My Assets", icon: "▤" },
    { to: "/upload", label: "Upload Asset", icon: "＋" },
    { to: "/verify", label: "Verify Asset", icon: "✓" },
    { to: "/admin", label: "Admin", icon: "⚙" },
    { to: "/profile", label: "Profile", icon: "◉" },
    { to: "/about", label: "About", icon: "ⓘ" }
  ];

  const pageNames = {
    "/": "Dashboard",
    "/about": "About",
    "/assets": "My Assets",
    "/upload": "Upload Asset",
    "/verify": "Verify Asset",
    "/admin": "Admin Dashboard",
    "/profile": "My Profile",
    "/login": "Login",
    "/register": "Create Account"
  };

  const pageTitle = location.pathname.startsWith("/blockchain/")
    ? "Blockchain Details"
    : pageNames[location.pathname] || "Ownership Ledger";

  return (
    <div className={loggedIn ? "app-layout" : "public-layout"}>

      {loggedIn && (
        <>
          {menuOpen && (
            <button
              className="sidebar-backdrop"
              onClick={closeMenu}
              aria-label="Close navigation menu"
            />
          )}

          <aside className={`ledger-sidebar ${menuOpen ? "mobile-open" : ""}`}>

            <div className="ledger-brand">
              <div className="brand-icon"><div className="brand-icon">
  <svg
    viewBox="0 0 24 24"
    width="26"
    height="26"
    fill="none"
    stroke="#ffffff"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="2" y="8" width="8" height="8" rx="2" />
    <rect x="14" y="8" width="8" height="8" rx="2" />
    <path d="M10 12 H14" />
  </svg>
</div></div>

              <div>
                <h5>Ownership</h5>
                <span>DIGITAL LEDGER</span>
              </div>

              <button
                className="mobile-close"
                onClick={closeMenu}
                aria-label="Close menu"
              >
                ×
              </button>
            </div>

            <div className="sidebar-label">WORKSPACE</div>

            <nav className="sidebar-nav">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? "active" : ""}`
                  }
                >
                  <span className="sidebar-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="sidebar-bottom">
              <div className="sidebar-status">
                <span className="status-dot"></span>
                Application Online
              </div>

              <button
                 className="sidebar-logout" onClick={logout}>
                <span className="logout-icon">↪</span>
                <span className="sidebar-logout-text">Logout</span>
              </button> 
            </div>

          </aside>
        </>
      )}

      <main className="ledger-main">

        {loggedIn && (
          <header className="ledger-header">

            <div className="header-page-info">

              <button
                className="mobile-menu-button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation menu"
              >
                ☰
              </button>

              <div>
                <span className="header-subtitle">
                  OWNERSHIP LEDGER / WORKSPACE
                </span>

                <h4>{pageTitle}</h4>
              </div>

            </div>

            <div className="header-user">
  <label className="header-avatar" title="Click to change photo">
    {photo ? <img src={photo} alt="Profile" /> : "U"}
    <input type="file" accept="image/*" onChange={handlePhoto} hidden />
  </label>

  <NavLink
    to="/profile"
    className="header-user-info"
    style={{ textDecoration: "none", color: "inherit" }}
  >
    <strong>My Account</strong>
    <span>
      <span className="header-verified-dot"></span>
      Account Profile
    </span>
  </NavLink>
</div>

          </header>
        )}

        <div className={loggedIn ? "ledger-content" : "public-content"}>
          <Routes>
            <Route
              path="/"
              element={<Protected><Home /></Protected>}
            />

            <Route
              path="/about"
              element={<Protected><About /></Protected>}
            />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/upload"
              element={<Protected><Upload /></Protected>}
            />

            <Route
              path="/assets"
              element={<Protected><Assets /></Protected>}
            />

            <Route
              path="/blockchain/:id"
              element={<Protected><Blockchain /></Protected>}
            />

            <Route
              path="/verify"
              element={<Protected><Verify /></Protected>}
            />

            <Route
              path="/admin"
              element={<Protected><Admin /></Protected>}
            />

            <Route
              path="/profile"
              element={<Protected><Profile /></Protected>}
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </div>

      </main>
    </div>
  );
}