import { NavLink, useNavigate } from "react-router-dom";
import {
  FaHome, FaVideo, FaFileAlt, FaClipboardList, FaTasks,
  FaBook, FaUsers, FaUpload, FaSignOutAlt, FaQuestionCircle, FaRobot,
} from "react-icons/fa";
import "../styles/sidebar.css";

const STUDENT_LINKS = [
  { to: "/student", label: "Dashboard", icon: <FaHome /> },
  { to: "/videos", label: "Videos", icon: <FaVideo /> },
  { to: "/viewNotes", label: "Notes", icon: <FaFileAlt /> },
  { to: "/quiz", label: "Quizzes", icon: <FaQuestionCircle /> },
  { to: "/assignments", label: "Assignments", icon: <FaTasks /> },
  { to: "/mock-interview", label: "AI Interview", icon: <FaRobot /> },
];

const ADMIN_LINKS = [
  { to: "/admin", label: "Dashboard", icon: <FaHome /> },
  { to: "/courseList", label: "Courses", icon: <FaBook /> },
  { to: "/students", label: "Students", icon: <FaUsers /> },
  { to: "/uploadvideo", label: "Videos", icon: <FaUpload /> },
  { to: "/addNotes", label: "Notes", icon: <FaFileAlt /> },
  { to: "/createassignment", label: "Assignments", icon: <FaTasks /> },
  { to: "/createQuiz", label: "Quizzes", icon: <FaClipboardList /> },
  { to: "/ai-generator", label: "AI Generator", icon: <FaRobot /> },
];

function Sidebar({ collapsed, mobileOpen }) {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  const links = user?.role === "ADMIN" ? ADMIN_LINKS : user?.role === "STUDENT" ? STUDENT_LINKS : [];

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "open" : ""}`}>
      <ul>
        <li className="side-label">{user?.role === "ADMIN" ? "Administration" : "Learning"}</li>

        {links.map((l) => (
          <li key={l.to}>
            <NavLink
              to={l.to}
              title={l.label}
              className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
            >
              <span className="ico">{l.icon}</span>
              <span className="side-text">{l.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>

      <a
        href="#logout"
        className="side-link logout"
        title="Logout"
        onClick={(e) => {
          e.preventDefault();
          logout();
        }}
      >
        <span className="ico"><FaSignOutAlt /></span>
        <span className="side-text">Logout</span>
      </a>
    </aside>
  );
}

export default Sidebar;
