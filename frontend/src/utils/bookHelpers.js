/**
 * KONTRAK FUNGSI
 *
 * buildBooksQuery({ status, category, search })
 *   Seharusnya : mengubah filter jadi query string "?status=..&category=..&search=..".
 *   Seharusnya : mengabaikan field kosong; mengembalikan "" jika tidak ada filter.
 *   Seharusnya : meng-encode karakter khusus (mis. "&" pada "Sains & Teknologi").
 *   Tidak boleh: error saat argumen undefined, atau menyertakan "status=" kosong.
 *
 * buildBookPayload(formData, isEdit)
 *   Seharusnya : memvalidasi form dan menghasilkan payload siap kirim ke API.
 *   Seharusnya : trim judul/penulis, year -> integer, pages kosong -> 0.
 *   Seharusnya : coverUrl kosong + mode edit -> coverUrl: null (hapus sampul);
 *                coverUrl kosong + mode tambah -> properti coverUrl tidak dikirim.
 *   Tidak boleh: lolos jika judul/penulis kosong (hanya spasi) atau tahun tidak valid
 *                (bukan angka / di luar 1..2100) -> mengembalikan null.
 */

export function buildBooksQuery({ status, category, search } = {}) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (category) params.set("category", category);
  if (search) params.set("search", search);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function buildBookPayload(formData, isEdit = false) {
  const title = formData.title?.trim() ?? "";
  const author = formData.author?.trim() ?? "";
  const year = parseInt(formData.year, 10);

  if (!title || !author) return null;
  if (!Number.isInteger(year) || year < 1 || year > 2100) return null;

  const payload = {
    title,
    author,
    category: formData.category,
    year,
    pages: Math.max(0, parseInt(formData.pages, 10) || 0),
    status: formData.status,
  };

  const cover = formData.coverUrl?.trim() ?? "";
  if (cover) {
    payload.coverUrl = cover;
  } else if (isEdit) {
    payload.coverUrl = null;
  }

  return payload;
}
