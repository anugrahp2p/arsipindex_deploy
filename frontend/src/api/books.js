import { clearSession, getToken } from "./auth";
import { buildBooksQuery } from "../utils/bookHelpers";
import { API_URL as BASE_URL } from "./config";

async function request(path, options = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server. Pastikan backend berjalan.");
  }

  if (res.status === 401) {
    // Token tidak ada / kedaluwarsa: hapus sesi lalu minta App kembali ke halaman login.
    clearSession();
    window.dispatchEvent(new Event("auth:expired"));
    throw new Error("Sesi berakhir, silakan login kembali.");
  }

  if (res.status === 204) return null;

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    // Filter backend selalu mengembalikan { statusCode, path, timestamp, message }
    // dengan message berupa string atau array string.
    const msg = Array.isArray(body?.message)
      ? body.message.join(", ")
      : (body?.message ?? `Permintaan gagal (${res.status})`);
    throw new Error(msg);
  }
  return body;
}

export function fetchBooks(filters = {}) {
  return request(`/books${buildBooksQuery(filters)}`);
}

export const fetchStats = () => request("/books/stats");

export const createBook = (data) =>
  request("/books", { method: "POST", body: JSON.stringify(data) });

export const updateBook = (id, data) =>
  request(`/books/${id}`, { method: "PATCH", body: JSON.stringify(data) });

export const deleteBook = (id) => request(`/books/${id}`, { method: "DELETE" });

// Fitur AI (Tugas 13): hasilnya hanya DRAF untuk mengisi form, tidak tersimpan otomatis.
export const draftBookFromText = (text) =>
  request("/ai/book-draft", { method: "POST", body: JSON.stringify({ text }) });

export const sendChatMessage = (message) =>
  request("/ai/chat", { method: "POST", body: JSON.stringify({ message }) });
