import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login, register, saveSession } from "../api.js";

export default function AuthPage({ isRegister = false }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (isRegister) {
        await register({ name, email, password });
      }
      saveSession(await login({ email, password }));
      navigate("/tasks");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth">
      <div className="auth-card">
        <div className="logo">kerjain<span>.</span></div>
        <h1>{isRegister ? "Bikin akun dulu" : "Masuk, yuk"}</h1>
        <p className="muted">
          {isRegister
            ? "Catat semua kerjaan biar nggak ada yang kelewat."
            : "Task kamu udah nungguin."}
        </p>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <label>
              Nama
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                required
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Kata sandi
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={isRegister ? 8 : undefined}
              required
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-main" disabled={loading}>
            {loading ? "Sebentar..." : isRegister ? "Daftar" : "Masuk"}
          </button>
        </form>

        <p className="switch">
          {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Masuk" : "Daftar"}
          </Link>
        </p>
      </div>
    </main>
  );
}
