import { API_URL } from "../config";
import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  FaEnvelope, FaLock, FaEye, FaEyeSlash, FaArrowRight,
  FaExclamationCircle, FaArrowLeft, FaVideo, FaClipboardList, FaGraduationCap,
} from "react-icons/fa";
import "../styles/forms.css";

function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (message) setMessage("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      setMessage("Please enter email and password");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_URL}/api/login`, form);
      const user = response.data;

      localStorage.setItem("user", JSON.stringify(user));
      navigate(user.role === "ADMIN" ? "/admin" : "/student");
    } catch (error) {
      setMessage("Invalid Email or Password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* LEFT: brand panel */}
      <aside className="auth-aside">
        <Link to="/" className="brand" style={{ position: "relative", zIndex: 1 }}>
          <span className="brand-mark" style={{ background: "rgba(255,255,255,.16)", boxShadow: "none" }}>V</span>
          <span className="brand-name">Vcube<span>.</span></span>
        </Link>

        <div style={{ position: "relative", zIndex: 1 }}>
          <h1>Learn smarter. <span>Grow faster.</span></h1>
          <p className="lead">
            Your classes, notes, quizzes and assignments in one clean place —
            built to keep you moving toward your career goals.
          </p>
          <ul className="auth-points">
            <li><span className="dot"><FaVideo /></span> Recorded sessions you can replay anytime</li>
            <li><span className="dot"><FaClipboardList /></span> Quizzes and assignments with instant feedback</li>
            <li><span className="dot"><FaGraduationCap /></span> Placement-focused, industry-led training</li>
          </ul>
        </div>

        <small>© 2026 Vcube Software Solutions</small>
      </aside>

      {/* RIGHT: form */}
      <main className="auth-main">
        <div>
          <div className="auth-box">
            <h2>Welcome back 👋</h2>
            <p className="sub">Sign in to continue to your dashboard.</p>

            {message && (
              <div className="alert-x" role="alert">
                <FaExclamationCircle /> {message}
              </div>
            )}

            <form onSubmit={handleLogin} noValidate>
              <div className="field">
                <label htmlFor="email">Email</label>
                <div className="input-ico">
                  <FaEnvelope />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="password">Password</label>
                <div className="input-ico">
                  <FaLock />
                  <input
                    id="password"
                    type={showPw ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={form.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="toggle-eye"
                    onClick={() => setShowPw(!showPw)}
                    aria-label={showPw ? "Hide password" : "Show password"}
                  >
                    {showPw ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <button type="submit" className="submit-main" disabled={loading}>
                {loading ? <span className="spin" /> : <>Sign in <FaArrowRight /></>}
              </button>
            </form>
          </div>

          <Link to="/" className="back-home">
            <FaArrowLeft /> Back to website
          </Link>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
