import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { API_URL } from "../config";
import "../styles/ai.css";

const safe = (t) => {
  try {
    return typeof t === "string" ? JSON.parse(t) : t;
  } catch {
    return null;
  }
};
const arr = (v) => (Array.isArray(v) ? v : []);

function MockInterview() {
  const [cfg, setCfg] = useState({ interviewType: "Technical", level: "Beginner", totalQuestions: 5 });
  const [session, setSession] = useState(null); // { id, total }
  const [question, setQuestion] = useState(null);
  const [number, setNumber] = useState(1);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [finished, setFinished] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

  const loadHistory = () =>
    axios.get(`${API_URL}/api/mock/my`).then((r) => setHistory(r.data)).catch(() => {});

  useEffect(() => {
    loadHistory();
  }, []);

  const err = (e, fallback) => setMsg(`❌ ${e.response?.data?.message || fallback}`);

  const start = async () => {
    setBusy(true);
    setMsg("");
    try {
      const r = await axios.post(`${API_URL}/api/mock/start`, cfg);
      setSession({ id: r.data.interviewId, total: r.data.total });
      setQuestion(r.data.next);
      setNumber(1);
      setAnswer("");
      setEvaluation(null);
      setFinished(false);
      setResult(null);
    } catch (e) {
      err(e, "Could not start the interview");
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    if (!answer.trim()) return setMsg("❌ Write your answer first");
    setBusy(true);
    setMsg("");
    try {
      const r = await axios.post(`${API_URL}/api/mock/${session.id}/answer`, {
        questionId: question.id,
        answer,
      });
      setEvaluation(safe(r.data.evaluation) || { feedback: String(r.data.evaluation) });
      setFinished(r.data.finished);
      setQuestion(r.data.next || null);
    } catch (e) {
      err(e, "Could not evaluate your answer");
    } finally {
      setBusy(false);
    }
  };

  const nextQuestion = () => {
    setEvaluation(null);
    setAnswer("");
    setNumber((n) => n + 1);
  };

  const finish = async () => {
    setBusy(true);
    setMsg("");
    try {
      const r = await axios.post(`${API_URL}/api/mock/${session.id}/finish`);
      setResult({ score: r.data.score, ...(safe(r.data.feedback) || {}) });
      setSession(null);
      setEvaluation(null);
      loadHistory();
    } catch (e) {
      err(e, "Could not finish");
    } finally {
      setBusy(false);
    }
  };

  const mic = () => {
    if (!SpeechRec) return;
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = new SpeechRec();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.onresult = (e) => setAnswer((a) => `${a} ${e.results[0][0].transcript}`.trim());
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const Scores = ({ e }) => (
    <div className="ai-scores">
      {[["Overall", e.score], ["Correctness", e.correctness], ["Communication", e.communication],
        ["Technical", e.technical], ["Confidence", e.confidence]].map(([k, v]) => (
        <div key={k}><b>{v ?? "-"}</b>{k} /10</div>
      ))}
    </div>
  );

  return (
    <div className="ai-page">
      <div className="hero-banner">
        <span className="pill">AI</span>
        <h1>AI Mock Interview</h1>
        <p>Practice questions for your department and get instant feedback.</p>
      </div>

      {msg && <div className="ai-msg">{msg}</div>}

      {!session && !result && (
        <div className="card-x ai-box">
          <div className="ai-row">
            <div>
              <label>Interview type</label>
              <select value={cfg.interviewType} onChange={(e) => setCfg({ ...cfg, interviewType: e.target.value })}>
                <option>Technical</option><option>HR</option><option>Mixed</option>
              </select>
            </div>
            <div>
              <label>Level</label>
              <select value={cfg.level} onChange={(e) => setCfg({ ...cfg, level: e.target.value })}>
                <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
              </select>
            </div>
            <div>
              <label>Questions</label>
              <select value={cfg.totalQuestions} onChange={(e) => setCfg({ ...cfg, totalQuestions: Number(e.target.value) })}>
                {[3, 5, 7, 10].map((n) => <option key={n}>{n}</option>)}
              </select>
            </div>
          </div>
          <div className="ai-actions">
            <button className="btn-x" onClick={start} disabled={busy}>{busy ? "Preparing..." : "Start interview"}</button>
          </div>
        </div>
      )}

      {session && (
        <div className="card-x ai-box">
          <span className="ai-chip">Question {Math.min(number, session.total)} of {session.total}</span>

          {!evaluation && question && (
            <>
              <div className="ai-q">{question.question}</div>
              <textarea value={answer} onChange={(e) => setAnswer(e.target.value)}
                maxLength={4000} placeholder="Type your answer here..." />
              <div className="ai-actions">
                <button className="btn-x" onClick={submit} disabled={busy}>{busy ? "Evaluating..." : "Submit answer"}</button>
                {SpeechRec && (
                  <button className="btn-x" onClick={mic}>{listening ? "⏹ Stop" : "🎤 Speak"}</button>
                )}
              </div>
            </>
          )}

          {evaluation && (
            <>
              <Scores e={evaluation} />
              {evaluation.feedback && <p><b>Feedback:</b> {evaluation.feedback}</p>}
              {arr(evaluation.missing).length > 0 && (
                <><b>Missing points</b><ul className="ai-list">{arr(evaluation.missing).map((m, i) => <li key={i}>{m}</li>)}</ul></>
              )}
              {evaluation.correctAnswer && <p><b>Better answer:</b> {evaluation.correctAnswer}</p>}
              {arr(evaluation.improvements).length > 0 && (
                <><b>How to improve</b><ul className="ai-list">{arr(evaluation.improvements).map((m, i) => <li key={i}>{m}</li>)}</ul></>
              )}
              <div className="ai-actions">
                {finished
                  ? <button className="btn-x" onClick={finish} disabled={busy}>{busy ? "Preparing report..." : "Finish and see report"}</button>
                  : <button className="btn-x" onClick={nextQuestion}>Next question →</button>}
              </div>
            </>
          )}
        </div>
      )}

      {result && (
        <div className="card-x ai-box">
          <h2>Interview report</h2>
          <div className="ai-scores"><div><b>{result.score ?? "-"}</b>Average score /10</div></div>
          {result.summary && <p>{result.summary}</p>}
          {arr(result.weakTopics).length > 0 && (
            <><b>Weak topics</b><ul className="ai-list">{arr(result.weakTopics).map((m, i) => <li key={i}>{m}</li>)}</ul></>
          )}
          {arr(result.suggestions).length > 0 && (
            <><b>Suggestions</b><ul className="ai-list">{arr(result.suggestions).map((m, i) => <li key={i}>{m}</li>)}</ul></>
          )}
          {arr(result.roadmap).length > 0 && (
            <><b>Learning roadmap</b><ol className="ai-list">{arr(result.roadmap).map((m, i) => <li key={i}>{m}</li>)}</ol></>
          )}
          <div className="ai-actions">
            <button className="btn-x" onClick={() => setResult(null)}>Practice again</button>
          </div>
        </div>
      )}

      {history.length > 0 && !session && (
        <div className="card-x" style={{ marginTop: 16 }}>
          <h3>Your previous interviews</h3>
          <table className="ai-history">
            <thead><tr><th>Date</th><th>Type</th><th>Level</th><th>Status</th><th>Score</th></tr></thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id}>
                  <td>{h.createdAt ? new Date(h.createdAt).toLocaleDateString() : ""}</td>
                  <td>{h.interviewType}</td><td>{h.level}</td><td>{h.status}</td><td>{h.score ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default MockInterview;
