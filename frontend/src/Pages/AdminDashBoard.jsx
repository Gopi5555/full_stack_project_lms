import { Link } from "react-router-dom";
import {
  FaUserPlus, FaUsers, FaPlusCircle, FaFileAlt, FaBook,
  FaUpload, FaTasks, FaClipboardList, FaArrowRight, FaRobot,
} from "react-icons/fa";

const ACTIONS = [
  { to: "/adduser", title: "Add Users", desc: "Create student or admin accounts", icon: <FaUserPlus />, bg: "var(--info-bg)", fg: "var(--info)" },
  { to: "/students", title: "Students", desc: "View, search and edit students", icon: <FaUsers />, bg: "var(--success-bg)", fg: "var(--success)" },
  { to: "/addCourse", title: "Add Course", desc: "Publish a new course", icon: <FaPlusCircle />, bg: "var(--warning-bg)", fg: "var(--warning)" },
  { to: "/courseList", title: "Courses", desc: "Manage all courses", icon: <FaBook />, bg: "var(--brand-100)", fg: "var(--brand-800)" },
  { to: "/uploadvideo", title: "Upload Video", desc: "Share recorded sessions", icon: <FaUpload />, bg: "var(--danger-bg)", fg: "var(--danger)" },
  { to: "/addNotes", title: "Notes", desc: "Upload study material", icon: <FaFileAlt />, bg: "var(--info-bg)", fg: "var(--info)" },
  { to: "/createassignment", title: "Assignments", desc: "Create and review tasks", icon: <FaTasks />, bg: "var(--success-bg)", fg: "var(--success)" },
  { to: "/createQuiz", title: "Quizzes", desc: "Build quizzes for students", icon: <FaClipboardList />, bg: "var(--warning-bg)", fg: "var(--warning)" },
  { to: "/ai-generator", title: "AI Generator", desc: "Generate quizzes, assignments and questions", icon: <FaRobot />, bg: "var(--brand-100)", fg: "var(--brand-800)" },
];

function AdminDashBoard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div>
      <div className="hero-banner">
        <span className="pill">Admin console</span>
        <h1>{greet}, {user?.name?.split(" ")[0] || "Admin"} 👋</h1>
        <p>Manage courses, students and learning content from one place.</p>
      </div>

      <div className="section-title">
        <h2>Quick actions</h2>
      </div>

      <div className="card-grid">
        {ACTIONS.map((a) => (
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

export default AdminDashBoard;
