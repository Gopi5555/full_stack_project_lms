import React from "react";
import { Link } from "react-router-dom";
import { FaVideo, FaFileAlt, FaQuestionCircle, FaTasks, FaArrowRight, FaRobot } from "react-icons/fa";

const ITEMS = [
  { to: "/videos", title: "Videos", desc: "Watch recorded classes for your course", icon: <FaVideo />, bg: "var(--danger-bg)", fg: "var(--danger)" },
  { to: "/viewNotes", title: "Notes", desc: "Read and download study material", icon: <FaFileAlt />, bg: "var(--info-bg)", fg: "var(--info)" },
  { to: "/quiz", title: "Quizzes", desc: "Test yourself and see your score", icon: <FaQuestionCircle />, bg: "var(--warning-bg)", fg: "var(--warning)" },
  { to: "/assignments", title: "Assignments", desc: "Submit work before the deadline", icon: <FaTasks />, bg: "var(--success-bg)", fg: "var(--success)" },
  { to: "/mock-interview", title: "AI Mock Interview", desc: "Practice interviews with instant AI feedback", icon: <FaRobot />, bg: "var(--brand-100)", fg: "var(--brand-800)" },
];

function StudentDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div>
      <div className="hero-banner">
        <span className="pill">{(user?.department || "Student").replace("_", " ")}</span>
        <h1>{greet}, {user?.name?.split(" ")[0] || "there"} 👋</h1>
        <p>Pick up where you left off — your videos, notes, quizzes and assignments are all here.</p>
      </div>

      <div className="section-title">
        <h2>Jump back in</h2>
      </div>

      <div className="card-grid">
        {ITEMS.map((a) => (
          <Link key={a.to} to={a.to} className="tile">
            <span className="t-ico" style={{ background: a.bg, color: a.fg }}>{a.icon}</span>
            <h3>{a.title}</h3>
            <p>{a.desc}</p>
            <FaArrowRight className="arrow" />
          </Link>
        ))}
      </div>
    </div>
  );
}

export default StudentDashboard;
