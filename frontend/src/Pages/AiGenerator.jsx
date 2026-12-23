import { useState } from "react";
import axios from "axios";
import { API_URL } from "../config";
import "../styles/ai.css";

const TABS = [
  { id: "quiz", label: "Quiz (MCQ)", path: "quiz", def: 10 },
  { id: "assignment", label: "Assignment", path: "assignment", def: 10 },
  { id: "interview", label: "Interview questions", path: "interview-questions", def: 20 },
];

// the AI returns JSON text; accept an array or an object that wraps one
function toList(data) {
  const v = typeof data === "string" ? JSON.parse(data) : data;
  if (Array.isArray(v)) return v;
  const inner = Object.values(v).find(Array.isArray);
  if (!inner) throw new Error("bad format");
  return inner;
}

// "B", "b", "optionB", "Option B", "B)" or the option's own text -> "B"
function letterOf(q) {
  const raw = String(q.correctAnswer ?? "").trim();
  const m = raw.match(/^(?:option\s*)?([ABCD])\b/i) || raw.match(/([ABCD])\s*$/i);
  if (m) return m[1].toUpperCase();
  const idx = ["A", "B", "C", "D"].find(
    (L) => String(q[`option${L}`] ?? "").trim().toLowerCase() === raw.toLowerCase()
  );
  return idx || "A";
}

function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

function AiGenerator() {
  const [tab, setTab] = useState("quiz");
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [count, setCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");

  const current = TABS.find((t) => t.id === tab);

  const switchTab = (t) => {
    setTab(t.id);
    setCount(t.def);
    setItems([]);
    setMsg("");
    setTitle("");
  };

  const generate = async () => {
    if (!topic.trim()) {
      setMsg("❌ Enter a topic");
      return;
    }
    setLoading(true);
    setMsg("");
    setItems([]);
    try {
      const res = await axios.post(`${API_URL}/api/ai/${current.path}`, {
        topic: topic.trim(),
        difficulty,
        count: Number(count),
      });
      if (tab === "assignment") {
        const obj = typeof res.data === "string" ? JSON.parse(res.data) : res.data;
        setTitle(obj.title || topic);
        setItems(toList(obj.questions));
      } else {
        setTitle(topic);
        const list = toList(res.data);
        setItems(tab === "quiz" ? list.map((q) => ({ ...q, correctAnswer: letterOf(q) })) : list);
      }
      setMsg("✅ Generated. Review and edit before publishing.");
    } catch (e) {
      const r = e.response;
      setMsg(
        `❌ ${
          r?.data?.message ||
          (r
            ? `Server error ${r.status}`
            : e.name === "SyntaxError" || e.message === "bad format"
            ? "The AI answer was not in the expected format. Click Generate again."
            : "Cannot reach the backend. Wait a minute for it to wake up, then check REACT_APP_API_URL and CORS_ORIGINS.")
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  const edit = (i, field, value) =>
    setItems(items.map((x, n) => (n === i ? { ...x, [field]: value } : x)));
  const remove = (i) => setItems(items.filter((_, n) => n !== i));

  const publishQuiz = async () => {
    if (!title.trim() || items.length === 0) return setMsg("❌ Title and questions required");
    const bad = items.find((q) => !/^[ABCD]$/i.test(String(q.correctAnswer).trim()));
    if (bad) return setMsg("❌ Every question needs a correct answer A, B, C or D");
    setLoading(true);
    try {
      const quiz = await axios.post(`${API_URL}/api/quiz`, {
        title: title.trim(),
        description: `AI generated: ${topic}`,
      });
      for (const q of items) {
        await axios.post(`${API_URL}/api/quiz/question/${quiz.data.id}`, {
          question: q.question,
          optionA: q.optionA,
          optionB: q.optionB,
          optionC: q.optionC,
          optionD: q.optionD,
          correctAnswer: String(q.correctAnswer).trim().toUpperCase(),
        });
      }
      setMsg("✅ Quiz published for your department's students");
      setItems([]);
    } catch (e) {
      setMsg(`❌ ${e.response?.data?.message || "Publish failed"}`);
    } finally {
      setLoading(false);
    }
  };

  const publishAssignment = async () => {
    const today = new Date().toISOString().split("T")[0];
    if (!title.trim() || items.length === 0) return setMsg("❌ Title and questions required");
    if (!dueDate || dueDate < today) return setMsg("❌ Pick a due date that is not in the past");
    setLoading(true);
    try {
      // students only see the questions. The answer key is never saved.
      const description = items.map((q, i) => `${i + 1}. ${q.question}`).join("\n\n");
      await axios.post(`${API_URL}/api/assignments`, { title: title.trim(), description, dueDate });
      setMsg("✅ Assignment published (answer key not stored: download it below if needed)");
    } catch (e) {
      setMsg(`❌ ${e.response?.data?.message || "Publish failed"}`);
    } finally {
      setLoading(false);
    }
  };

  const answerKey = () =>
    items.map((q, i) => `Q${i + 1}. ${q.question}\nAnswer: ${q.answer ?? q.correctAnswer ?? ""}\n`).join("\n");

  return (
    <div className="ai-page">
      <div className="hero-banner">
        <span className="pill">AI</span>
        <h1>AI Content Generator</h1>
        <p>Generate quizzes, assignments and interview questions, then review before publishing.</p>
      </div>

      <div className="ai-tabs">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? "on" : ""} onClick={() => switchTab(t)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="card-x ai-box">
        <div className="ai-row">
          <div>
            <label>Topic</label>
            <input value={topic} maxLength={200} onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Java Collections Framework" />
          </div>
          <div>
            <label>{tab === "interview" ? "Experience" : "Difficulty"}</label>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              {(tab === "interview" ? ["Fresher", "1-3 years", "3+ years"] : ["Easy", "Medium", "Hard"]).map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Questions</label>
            <input type="number" min="1" max="40" value={count} onChange={(e) => setCount(e.target.value)} />
          </div>
        </div>
        <div className="ai-actions">
          <button className="btn-x" onClick={generate} disabled={loading}>
            {loading ? "Working..." : "✨ Generate"}
          </button>
        </div>
        {msg && <div className="ai-msg">{msg}</div>}
      </div>

      {items.length > 0 && tab !== "interview" && (
        <div className="card-x ai-box" style={{ marginTop: 16 }}>
          <label>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
          {tab === "assignment" && (
            <div style={{ marginTop: 10 }}>
              <label>Due date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          )}

          {items.map((q, i) => (
            <div className="ai-item" key={i}>
              <textarea style={{ minHeight: 60 }} value={q.question} onChange={(e) => edit(i, "question", e.target.value)} />
              {tab === "quiz" ? (
                <>
                  <div className="opts">
                    {["A", "B", "C", "D"].map((L) => (
                      <input key={L} value={q[`option${L}`] || ""} placeholder={`Option ${L}`}
                        onChange={(e) => edit(i, `option${L}`, e.target.value)} />
                    ))}
                  </div>
                  <div className="meta">
                    <span>
                      Correct answer{" "}
                      <select value={String(q.correctAnswer).trim().toUpperCase()} style={{ width: 70 }}
                        onChange={(e) => edit(i, "correctAnswer", e.target.value)}>
                        {["A", "B", "C", "D"].map((L) => <option key={L}>{L}</option>)}
                      </select>
                    </span>
                    <button className="btn-x" onClick={() => remove(i)}>Remove</button>
                  </div>
                </>
              ) : (
                <>
                  <textarea style={{ minHeight: 60, marginTop: 8 }} value={q.answer || ""}
                    placeholder="Answer key (not shown to students)" onChange={(e) => edit(i, "answer", e.target.value)} />
                  <div className="meta"><span /><button className="btn-x" onClick={() => remove(i)}>Remove</button></div>
                </>
              )}
            </div>
          ))}

          <div className="ai-actions">
            <button className="btn-x" disabled={loading} onClick={tab === "quiz" ? publishQuiz : publishAssignment}>
              Publish to my department
            </button>
            {tab === "assignment" && (
              <button className="btn-x" onClick={() => download(`${title || "assignment"}-answer-key.txt`, answerKey())}>
                Download answer key
              </button>
            )}
          </div>
        </div>
      )}

      {items.length > 0 && tab === "interview" && (
        <div className="card-x ai-box" style={{ marginTop: 16 }}>
          {["Basic", "Intermediate", "Advanced"].map((lvl) => {
            const group = items.filter((q) => (q.level || "").toLowerCase() === lvl.toLowerCase());
            if (group.length === 0) return null;
            return (
              <div key={lvl}>
                <h3 style={{ marginTop: 14 }}>{lvl}</h3>
                {group.map((q, i) => (
                  <div className="ai-item" key={i}>
                    <b>{q.question}</b>
                    <p style={{ marginBottom: 0 }}>{q.answer}</p>
                  </div>
                ))}
              </div>
            );
          })}
          <div className="ai-actions">
            <button className="btn-x" onClick={() => download(`${topic || "interview"}-questions.txt`, answerKey())}>
              Download questions and answers
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AiGenerator;
