import { API_URL } from "../config";
import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import "../styles/quiz.css";

function AttemptQuizPage() {

    const { id } = useParams();
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [score, setScore] = useState(null);

    useEffect(() => {
        axios.get(`${API_URL}/api/quiz/questions/${id}`)
            .then(res => setQuestions(res.data));
    }, [id]);

    const handleSelect = (qid, ans) => {
        setAnswers({ ...answers, [qid]: ans });
    };

    const handleSubmit = async () => {
        try {
            const res = await axios.post(`${API_URL}/api/quiz/${id}/submit`, answers);
            setScore(res.data);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch {
            alert("Could not submit the quiz. Please try again.");
        }
    };

    const answered = Object.keys(answers).length;
    const pct = questions.length ? Math.round((answered / questions.length) * 100) : 0;

    if (score) {
        const percent = score.total ? Math.round((score.correct / score.total) * 100) : 0;
        return (
            <div className="quiz-container">
                <div className="score-card">
                    <p>{percent >= 70 ? "Great job! 🎉" : "Keep practising 💪"}</p>
                    <div className="big">{score.correct} / {score.total}</div>
                    <p>You scored {percent}%</p>
                </div>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 20 }}>
                    <Link to="/quiz" className="download-btn">Back to quizzes</Link>
                    <button className="primary-btn" onClick={() => { setScore(null); setAnswers({}); }}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="quiz-container attempt">

            <div className="q-progress">
                <div className="meta">
                    <span>{answered} of {questions.length} answered</span>
                    <span>{pct}%</span>
                </div>
                <div className="bar"><i style={{ width: `${pct}%` }} /></div>
            </div>

            {questions.map((q, i) => (
                <div key={q.id} className="quiz-card">

                    <h4><span className="q-num">{i + 1}</span>{q.question}</h4>

                    {["A", "B", "C", "D"].map(opt => (
                        <label key={opt}>
                            <input
                                type="radio"
                                name={q.id}
                                checked={answers[q.id] === opt}
                                onChange={() => handleSelect(q.id, opt)}
                            />
                            {q["option" + opt]}
                        </label>
                    ))}

                </div>
            ))}

            <button onClick={handleSubmit} disabled={answered === 0}>Submit answers</button>

        </div>
    );
}

export default AttemptQuizPage;
