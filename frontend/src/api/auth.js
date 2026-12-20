import { API_URL as BASE_URL } from "./config";

const TOKEN_KEY = "arsipindex_token";
const USER_KEY = "arsipindex_user";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function saveSession({ accessToken, user }) {
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  Object.keys(localStorage)
    .filter((key) => key.startsWith("arsipindex_cache_"))
    .forEach((key) => localStorage.removeItem(key));
}

async function authRequest(path, payload) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server. Pastikan backend berjalan.");
  }

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = Array.isArray(body?.message)
      ? body.message.join(", ")
      : (body?.message ?? `Permintaan gagal (${res.status})`);
    throw new Error(msg);
  }
  if (!body?.accessToken) {
    throw new Error(
      "Respons server tidak valid. Pastikan VITE_API_URL mengarah ke backend.",
    );
  }

  saveSession(body);
  return body;
}

export const login = (email, password) =>
  authRequest("/auth/login", { email, password });

export const register = (name, email, password) =>
  authRequest("/auth/register", { name, email, password });
