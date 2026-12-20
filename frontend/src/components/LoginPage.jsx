import { useState } from "react";
import { login, register } from "../api/auth";
import { EyeIcon, EyeOffIcon } from "./Icons";

export default function LoginPage({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === "login";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const session = isLogin
        ? await login(email.trim(), password)
        : await register(name.trim(), email.trim(), password);
      onAuthenticated(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode(isLogin ? "register" : "login");
    setShowPassword(false);
    setError("");
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center items-center px-4 py-6 md:p-6">
      <main className="w-full max-w-md bg-surface-container border border-outline-variant rounded-lg shadow-sm p-6 md:p-8">
        <header className="mb-6">
          <h1 className="text-[24px] leading-[30px] tracking-[-0.025em] font-bold text-on-surface">
            Arsipindex
          </h1>
          <p className="text-[13px] leading-[18px] text-on-surface-variant mt-1">
            {isLogin
              ? "Masuk untuk membuka arsip bacaanmu"
              : "Buat akun untuk mulai menyusun arsip bacaanmu"}
          </p>
        </header>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="space-y-1">
              <label
                htmlFor="auth-name"
                className="block text-[13px] leading-[18px] font-medium text-on-surface"
              >
                Nama
              </label>
              <input
                id="auth-name"
                type="text"
                placeholder="Budi Santoso"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                className="w-full rounded-md bg-surface-container border border-outline-variant px-3 py-2 text-[14px] leading-[20px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                required
                autoFocus
              />
            </div>
          )}

          <div className="space-y-1">
            <label
              htmlFor="auth-email"
              className="block text-[13px] leading-[18px] font-medium text-on-surface"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              placeholder="nama@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md bg-surface-container border border-outline-variant px-3 py-2 text-[14px] leading-[20px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              required
              autoFocus={isLogin}
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="auth-password"
              className="block text-[13px] leading-[18px] font-medium text-on-surface"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                placeholder={isLogin ? "Masukkan password" : "Minimal 8 karakter"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={isLogin ? undefined : 8}
                className="w-full rounded-md bg-surface-container border border-outline-variant pl-3 pr-10 py-2 text-[14px] leading-[20px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
              <button
                type="button"
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </div>

          {error && (
            <div
              className="rounded-md bg-danger-tint border border-danger-border px-3 py-2 text-[13px] leading-[18px] text-danger"
              role="alert"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center px-4 py-3 md:py-2 rounded-md bg-primary text-on-primary text-[13px] leading-[18px] font-medium hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-opacity disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? "Memproses..." : isLogin ? "Masuk" : "Daftar"}
          </button>
        </form>

        <footer className="mt-6 pt-4 border-t border-outline-variant text-center">
          <p className="text-[13px] leading-[18px] text-on-surface-variant">
            {isLogin ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
            <button
              type="button"
              onClick={switchMode}
              className="font-medium text-primary hover:underline ml-1 cursor-pointer"
            >
              {isLogin ? "Daftar" : "Masuk"}
            </button>
          </p>
        </footer>
      </main>
    </div>
  );
}
