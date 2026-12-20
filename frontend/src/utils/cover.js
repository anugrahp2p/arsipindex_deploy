export function getCoverUrl(isbn) {
  const clean = String(isbn ?? "").replace(/[^0-9X]/gi, "");
  if (!clean) return "";
  return `https://covers.openlibrary.org/b/isbn/${clean}-L.jpg?default=false`;
}
 
/**
 * KONTRAK: toThumbnailUrl(url)
 *   Seharusnya : URL sampul Open Library ukuran besar (-L.jpg) diganti ke ukuran
 *                sedang (-M.jpg) karena sampul hanya tampil 52x76 px.
 *   Seharusnya : URL lain (host lain, data:, sudah -M) dikembalikan apa adanya.
 *   Tidak boleh: error pada null/undefined -> mengembalikan "".
 */
export function toThumbnailUrl(url) {
  if (!url) return "";
  return url.replace(
    /(covers\.openlibrary\.org\/b\/[^/]+\/[^/]+)-L\.jpg/,
    "$1-M.jpg",
  );
}
