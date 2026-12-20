import { clearSession, getToken } from "./auth";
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
    clearSession();
    window.dispatchEvent(new Event("auth:expired"));
    throw new Error("Sesi berakhir, silakan login kembali.");
  }

  if (res.status === 204) return null;

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = Array.isArray(body?.message)
      ? body.message.join(", ")
      : (body?.message ?? `Permintaan gagal (${res.status})`);
    throw new Error(msg);
  }
  if (body === null) {
    throw new Error(
      "Respons server tidak valid. Pastikan VITE_API_URL mengarah ke backend.",
    );
  }
  return body;
}

export const fetchNotes = (bookId) => request(`/books/${bookId}/notes`);

export const createNote = (bookId, data) =>
  request(`/books/${bookId}/notes`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateNote = (noteId, data) =>
  request(`/notes/${noteId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteNote = (noteId) =>
  request(`/notes/${noteId}`, { method: "DELETE" });
