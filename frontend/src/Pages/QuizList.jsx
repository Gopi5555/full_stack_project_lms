import { API_URL } from "../config";
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaPlay, FaQuestionCircle } from "react-icons/fa";
import "../styles/quiz.css";

function QuizList() {

    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem("user"));
    const navigate = useNavigate();

    useEffect(() => {

        if (!user) return;

        const url = user.role === "ADMIN"
            ? `${API_URL}/api/quiz/all`
            : `${API_URL}/api/quiz/student?email=${user.email}`;

        axios.get(url)
            .then(res => setQuizzes(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));

    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div>
            <div className="page-head">
                <div>
                    <h1>Quizzes</h1>
                    <p>Test your knowledge and track your score.</p>
                </div>
            </div>

            {loading ? (
                <div className="quiz-grid">
                    {[1, 2, 3].map(n => <div key={n} className="skeleton" style={{ height: 150 }} />)}
                </div>
            ) : quizzes.length === 0 ? (
                <div className="empty-state">
                    <div className="e-ico"><FaQuestionCircle /></div>
                    <h3>No quizzes available</h3>
                    <p>Check back soon — your trainer will publish quizzes here.</p>
                </div>
            ) : (
                <div className="quiz-grid">
                    {quizzes.map(q => (
                        <div key={q.id} className="quiz-card">
                            <h3>{q.title}</h3>
                            <p>{q.description}</p>

                            <button className="primary-btn" style={{ marginTop: 16 }} onClick={() => navigate(`/quiz/${q.id}`)}>
                                <FaPlay size={11} /> Start quiz
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default QuizList;
