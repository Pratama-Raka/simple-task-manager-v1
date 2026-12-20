import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  clearSession,
  createTask,
  getTasks,
  getToken,
  getUser,
  suggestPriority,
} from "../api.js";

const columns = [
  { key: "high", label: "Penting banget" },
  { key: "medium", label: "Lumayan" },
  { key: "low", label: "Santai dulu" },
];

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(false);
  const navigate = useNavigate();
  const token = getToken();
  const user = getUser();

  const logout = () => {
    clearSession();
    navigate("/login");
  };

  const handleError = (err) => {
    if (err.status === 401) {
      logout();
      return;
    }
    setError(err.message);
  };

  useEffect(() => {
    if (!token) return;
    getTasks()
      .then(setTasks)
      .catch((err) => {
        if (err.status === 401) {
          clearSession();
          navigate("/login");
        } else {
          setError(err.message);
        }
      });
  }, [token, navigate]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const task = await createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
      });
      setTasks([...tasks, task]);
      setTitle("");
      setDescription("");
      setPriority("medium");
      setReason("");
      setError("");
    } catch (err) {
      handleError(err);
    }
  };

  const handleSuggest = async () => {
    setAsking(true);
    setError("");
    try {
      const result = await suggestPriority({
        title: title.trim(),
        description: description.trim() || undefined,
      });
      setPriority(result.priority);
      setReason(result.reason);
    } catch (err) {
      handleError(err);
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="page">
      <header className="topbar">
        <div className="logo">kerjain<span>.</span></div>
        <div className="who">
          <span>Hai, {user?.name}</span>
          <button className="btn btn-small" onClick={logout}>
            Keluar
          </button>
        </div>
      </header>

      <form className="card new-task" onSubmit={handleSubmit}>
        <h2>Ada kerjaan baru?</h2>
        <input
          placeholder="Judul task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          minLength={3}
          maxLength={200}
          required
        />
        <textarea
          placeholder="Deskripsi (boleh kosong)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={500}
          rows={2}
        />

        <div className="row">
          <div className="pills">
            {["low", "medium", "high"].map((p) => (
              <button
                type="button"
                key={p}
                className={`pill pill-${p} ${priority === p ? "on" : ""}`}
                onClick={() => setPriority(p)}
              >
                {p}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-ai"
            onClick={handleSuggest}
            disabled={asking || title.trim().length < 3}
          >
            {asking ? "Mikir..." : "✨ Saran Prioritas AI"}
          </button>
        </div>

        {reason && <p className="reason">AI bilang: {reason}</p>}
        {error && <p className="error">{error}</p>}
        <button className="btn btn-main">Tambah</button>
      </form>

      <section className="board">
        {columns.map((col) => {
          const list = tasks.filter((t) => t.priority === col.key);
          return (
            <div key={col.key} className="column">
              <h3 className={`col-title col-${col.key}`}>
                {col.label} <span>{list.length}</span>
              </h3>
              {list.map((task) => (
                <article key={task.id} className={`note note-${col.key}`}>
                  <strong>{task.title}</strong>
                  {task.description && <p>{task.description}</p>}
                </article>
              ))}
              {list.length === 0 && <p className="empty">Kosong</p>}
            </div>
          );
        })}
      </section>
    </div>
  );
}
