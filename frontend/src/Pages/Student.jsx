import { API_URL } from "../config";
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserPlus, FaEdit } from "react-icons/fa";
import "../styles/tablespage.css";

function Students() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const studentsPerPage = 10;

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  // Fetch students
  useEffect(() => {
    if (user?.email) {
      fetchStudents();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset page on search
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${API_URL}/api/students?email=${user.email}`
      );
      setStudents(res.data);
    } catch (error) {
      console.error("Error fetching students", error);
    } finally {
      setLoading(false);
    }
  };

  // Filter
  const searchText = search.toLowerCase();
  const filteredStudents = students.filter(
    (stu) =>
      stu.name?.toLowerCase().includes(searchText) ||
      stu.email?.toLowerCase().includes(searchText)
  );

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

  const indexOfLast = currentPage * studentsPerPage;
  const indexOfFirst = indexOfLast - studentsPerPage;

  const currentStudents = filteredStudents.slice(indexOfFirst, indexOfLast);

  return (
    <div className="page-container">

      <div className="page-head">
        <div>
          <h1>Students</h1>
          <p>{filteredStudents.length} {filteredStudents.length === 1 ? "person" : "people"} found</p>
        </div>
        <div className="actions">
          <button className="primary-btn" onClick={() => navigate("/adduser")}>
            <FaUserPlus /> Add Student
          </button>
        </div>
      </div>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search by name or email..."
        className="search-bar"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* LOADING */}
      {loading ? (
        <div className="skeleton" style={{ height: 320 }} />
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Department</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentStudents.length > 0 ? (
              currentStudents.map((stu) => (
                <tr key={stu.id}>
                  <td>{stu.id}</td>
                  <td>{stu.name}</td>
                  <td>{stu.email}</td>
                  <td><span className="badge-x">{(stu.role || "").toLowerCase()}</span></td>
                  <td><span className="badge-x green">{(stu.department || "").replace("_", " ")}</span></td>
                  <td>
                    <button
                      className="edit-btn"
                      onClick={() =>
                        navigate("/updateuser", { state: stu })
                      }
                    >
                      <FaEdit /> Edit
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", padding: 40, color: "var(--text-faint)" }}>
                  No students match your search
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {/* PAGINATION */}
      <div className="pagination">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => p - 1)}
        >
          ‹
        </button>

        <span>{currentPage}/{totalPages || 1}</span>

        <button
          disabled={currentPage >= totalPages}
          onClick={() => setCurrentPage((p) => p + 1)}
        >
          ›
        </button>
      </div>
    </div>
  );
}

export default Students;