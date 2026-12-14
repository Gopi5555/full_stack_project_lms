import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { FaBars, FaSearch, FaChevronDown, FaSignOutAlt, FaHome } from "react-icons/fa";
import "../styles/header.css";

function Header({ toggleSidebar }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef();

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  // close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initial = (user?.name || "U").trim().charAt(0).toUpperCase();

  return (
    <header className="header">
      <button className="menu-btn" onClick={toggleSidebar} aria-label="Toggle menu">
        <FaBars />
      </button>

      <Link to="/" className="brand">
        <span className="brand-mark">V</span>
        <span className="brand-name">
          Vcube<span>.</span>
        </span>
      </Link>

      <div className="header-search">
        <FaSearch />
        <input type="search" placeholder="Search courses, videos, notes..." />
      </div>

      <div className="header-right" ref={dropdownRef}>
        {user ? (
          <>
            <div
              className={`user-chip ${open ? "open" : ""}`}
              onClick={() => setOpen(!open)}
            >
              <span className="avatar">{initial}</span>
              <span className="u-meta">
                <div className="u-name">{user.name?.split(" ")[0]}</div>
                <div className="u-role">{(user.role || "").toLowerCase()}</div>
              </span>
              <FaChevronDown className="chev" />
            </div>

            {open && (
              <div className="menu-pop">
                <div className="pop-head">
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                </div>
                <Link to="/">
                  <FaHome /> Website home
                </Link>
                <button className="danger" onClick={logout}>
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            )}
          </>
        ) : (
          <Link to="/login">
            <button className="login-btn">Login</button>
          </Link>
        )}
      </div>
    </header>
  );
}

export default Header;
