import { useState } from "react";
import { login, register } from "../api/auth";

export default function LoginPage({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === "login";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const action = isLogin ? login : register;
      const session = await action(email.trim(), password);
      onAuthenticated(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode(isLogin ? "register" : "login");
    setError("");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="brand-title">Arsipindex</h1>
        <p className="subtitle">
          {isLogin ? "Masuk untuk membuka arsip bacaanmu" : "Buat akun baru"}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-stack">
            <div className="form-group">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                placeholder="nama@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                placeholder={isLogin ? "Password" : "Minimal 8 karakter"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={isLogin ? undefined : 8}
                required
              />
            </div>

            {error && (
              <div className="error-banner" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Memproses..." : isLogin ? "Masuk" : "Daftar"}
            </button>
          </div>
        </form>

        <p className="auth-switch">
          {isLogin ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
          <button type="button" className="btn-text-action" onClick={switchMode}>
            {isLogin ? "Daftar" : "Masuk"}
          </button>
        </p>
      </div>
    </div>
  );
}
