import { describe, expect, it } from "vitest";
import { buildBookPayload, buildBooksQuery } from "./bookHelpers";
import { toThumbnailUrl } from "./cover";

describe("buildBooksQuery", () => {
  it("happy path: menyusun query dari semua filter", () => {
    // Arrange
    const filters = { status: "sedang", category: "Filsafat", search: "madilog" };
    // Act
    const result = buildBooksQuery(filters);
    // Assert
    expect(result).toBe("?status=sedang&category=Filsafat&search=madilog");
  });

  it("edge: filter kosong / undefined menghasilkan string kosong", () => {
    expect(buildBooksQuery({ status: "", category: "", search: "" })).toBe("");
    expect(buildBooksQuery()).toBe("");
  });

  it("edge: field kosong diabaikan, hanya yang terisi dikirim", () => {
    const result = buildBooksQuery({ status: "", category: "Sejarah", search: "" });
    expect(result).toBe("?category=Sejarah");
  });

  it("edge: karakter khusus di-encode", () => {
    const result = buildBooksQuery({ category: "Sains & Teknologi" });
    expect(result).toBe("?category=Sains+%26+Teknologi");
  });
});

describe("buildBookPayload", () => {
  const validForm = {
    title: "  Madilog  ",
    author: " Tan Malaka ",
    category: "Filsafat",
    year: "1943",
    pages: "560",
    status: "selesai",
    coverUrl: "",
  };

  it("happy path: form valid menghasilkan payload yang sudah di-trim", () => {
    const payload = buildBookPayload(validForm);
    expect(payload).toEqual({
      title: "Madilog",
      author: "Tan Malaka",
      category: "Filsafat",
      year: 1943,
      pages: 560,
      status: "selesai",
    });
  });

  it("invalid: judul hanya spasi ditolak (null)", () => {
    expect(buildBookPayload({ ...validForm, title: "   " })).toBeNull();
  });

  it("invalid: tahun kosong, bukan angka, atau di luar rentang ditolak", () => {
    expect(buildBookPayload({ ...validForm, year: "" })).toBeNull();
    expect(buildBookPayload({ ...validForm, year: "abc" })).toBeNull();
    expect(buildBookPayload({ ...validForm, year: "2500" })).toBeNull();
  });

  it("edge: halaman kosong dijadikan 0", () => {
    expect(buildBookPayload({ ...validForm, pages: "" }).pages).toBe(0);
  });

  it("edge: sampul kosong -> mode edit mengirim null, mode tambah tidak mengirim", () => {
    expect(buildBookPayload(validForm, true).coverUrl).toBeNull();
    expect(buildBookPayload(validForm, false)).not.toHaveProperty("coverUrl");
  });
});

describe("toThumbnailUrl", () => {
  it("happy path: sampul Open Library -L diganti ke -M", () => {
    const url = "https://covers.openlibrary.org/b/isbn/9780140444490-L.jpg?default=false";
    expect(toThumbnailUrl(url)).toBe(
      "https://covers.openlibrary.org/b/isbn/9780140444490-M.jpg?default=false",
    );
  });

  it("edge: URL host lain dan data URL tidak diubah", () => {
    expect(toThumbnailUrl("https://example.com/a-L.jpg")).toBe("https://example.com/a-L.jpg");
    expect(toThumbnailUrl("data:image/jpeg;base64,AAA")).toBe("data:image/jpeg;base64,AAA");
  });

  it("edge: null / undefined / string kosong menghasilkan string kosong", () => {
    expect(toThumbnailUrl(null)).toBe("");
    expect(toThumbnailUrl(undefined)).toBe("");
    expect(toThumbnailUrl("")).toBe("");
  });
});
