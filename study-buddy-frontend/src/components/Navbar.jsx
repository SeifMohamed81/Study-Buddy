import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.png";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          <img src={logo} alt="Study Buddy Logo" className="navbar-logo" />
          <span className="logo-study">Study</span>
          <span className="logo-buddy">Buddy</span>
        </Link>

        {/* Desktop navigation links */}
        <ul className="navbar-links">
          <li><Link to="/">Home</Link></li>
          {user && <li><Link to="/create">Create Session</Link></li>}
          <li><Link to="/about">About</Link></li>
        </ul>

        {/* Desktop user section */}
        <div className="navbar-user">
          {user ? (
            <>
              <span className="navbar-username">Hi, {user.name}</span>
              <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login"    className="btn btn-outline">Login</Link>
              <Link to="/register" className="btn btn-primary">Register</Link>
            </>
          )}
        </div>

        {/* Hamburger button shown only on mobile */}
        <button
          className={`hamburger ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span /><span /><span />
        </button>
      </nav>

      {/* Mobile dropdown menu */}
      <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
        <Link to="/"       onClick={closeMenu}>Home</Link>
        
        {user && <Link to="/create" onClick={closeMenu}>Create Session</Link>}
        <Link to="/about">About</Link>
        {user ? (
          <>
            <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Hi, {user.name}</span>
            <button className="btn btn-danger btn-full" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login"    onClick={closeMenu} className="btn btn-outline btn-full">Login</Link>
            <Link to="/register" onClick={closeMenu} className="btn btn-primary btn-full">Register</Link>
          </>
        )}
      </div>
    </>
  );
};

export default Navbar;