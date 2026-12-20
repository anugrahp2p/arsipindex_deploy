const fromEnv = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

export const API_URL =
  fromEnv || (import.meta.env.DEV ? "http://localhost:3001" : "");

if (!API_URL) {
  console.error(
    "VITE_API_URL belum diisi saat build. Atur di environment build hosting lalu build ulang.",
  );
}
