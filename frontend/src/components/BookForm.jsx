import { useEffect, useRef, useState } from "react";
import {
  CATEGORIES,
  STATUS_LABEL,
  STATUS_ORDER,
  STATUS_THEME,
} from "../utils/status";
import ConfirmDialog from "./ConfirmDialog";
import GenreSelect from "./GenreSelect";
import { CloseIcon } from "./Icons";

function compressImageToDataUrl(file, maxWidth = 340, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("File gambar tidak dapat dibaca."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

const inputClass =
  "w-full rounded-md bg-surface-container border border-outline-variant px-3 py-2 text-[14px] leading-[20px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary";

export default function BookForm({ initialBook, onClose, onSubmitBook }) {
  const [formData, setFormData] = useState(() =>
    initialBook
      ? {
          title: initialBook.title,
          author: initialBook.author,
          category: initialBook.category,
          year: String(initialBook.year),
          pages: initialBook.pages ? String(initialBook.pages) : "",
          status: initialBook.status,
          coverUrl: initialBook.coverUrl ?? "",
        }
      : {
          title: "",
          author: "",
          category: "Filsafat",
          year: "",
          pages: "",
          status: "rencana",
          coverUrl: "",
        },
  );
  const [previewError, setPreviewError] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [confirmRemoveCover, setConfirmRemoveCover] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e) => {
      if (e.key === "Escape" && !pendingPayload && !confirmRemoveCover) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [onClose, pendingPayload, confirmRemoveCover]);

  const handleChange = (field) => (e) => {
    if (field === "coverUrl") {
      setPreviewError(false);
      setUploadError("");
    }
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Pilih file gambar (JPG, PNG, atau WebP).");
      return;
    }

    try {
      setUploadError("");
      setPreviewError(false);
      const dataUrl = await compressImageToDataUrl(file);
      setFormData((prev) => ({ ...prev, coverUrl: dataUrl }));
    } catch (err) {
      setUploadError(err.message);
    } finally {
      e.target.value = "";
    }
  };

  const persistBook = async (payload) => {
    setSubmitting(true);
    try {
      await onSubmitBook(payload, initialBook?.id);
      setPendingPayload(null);
      onClose();
    } catch {
      setPendingPayload(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.author.trim() || !formData.year) {
      return;
    }

    const trimmedCover = formData.coverUrl.trim();
    const payload = {
      title: formData.title.trim(),
      author: formData.author.trim(),
      category: formData.category,
      year: parseInt(formData.year, 10),
      pages: parseInt(formData.pages, 10) || 0,
      status: formData.status,
    };

    if (trimmedCover) {
      payload.coverUrl = trimmedCover;
    } else if (initialBook) {
      payload.coverUrl = null;
    }

    if (initialBook) {
      setPendingPayload(payload);
      return;
    }

    await persistBook(payload);
  };

  const isUploadedFile = formData.coverUrl.startsWith("data:image/");

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-book-title"
      onClick={(e) => {
        if (
          e.target === e.currentTarget &&
          !pendingPayload &&
          !confirmRemoveCover
        ) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg max-h-[90vh] bg-surface-container border border-outline-variant rounded-lg shadow-xl flex flex-col overflow-hidden">
        <header className="shrink-0 px-5 py-4 md:px-6 border-b border-outline-variant flex items-center justify-between gap-4">
          <h3
            id="modal-book-title"
            className="text-[16px] leading-[22px] font-semibold text-on-surface"
          >
            {initialBook ? "Edit Buku" : "Tambah Buku"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors cursor-pointer"
          >
            <CloseIcon />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="flex-1 min-h-0 flex flex-col overflow-hidden"
        >
          <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 md:px-6 md:py-5 space-y-4">
            <div className="space-y-1">
              <label
                htmlFor="title"
                className="block text-[13px] leading-[18px] font-medium text-on-surface"
              >
                Judul Buku
              </label>
              <input
                id="title"
                type="text"
                placeholder="Judul lengkap buku"
                value={formData.title}
                onChange={handleChange("title")}
                className={inputClass}
                required
                autoFocus
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="author"
                className="block text-[13px] leading-[18px] font-medium text-on-surface"
              >
                Penulis
              </label>
              <input
                id="author"
                type="text"
                placeholder="Nama penulis"
                value={formData.author}
                onChange={handleChange("author")}
                className={inputClass}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-7 space-y-1">
                <label
                  htmlFor="category"
                  className="block text-[13px] leading-[18px] font-medium text-on-surface"
                >
                  Genre
                </label>
                <GenreSelect
                  id="category"
                  value={formData.category}
                  options={CATEGORIES}
                  ariaLabel="Pilih genre"
                  onChange={(category) =>
                    setFormData((prev) => ({ ...prev, category }))
                  }
                />
              </div>

              <div className="md:col-span-5 space-y-1">
                <label
                  htmlFor="year"
                  className="block text-[13px] leading-[18px] font-medium text-on-surface"
                >
                  Tahun Terbit
                </label>
                <input
                  id="year"
                  type="number"
                  min="1"
                  max="2100"
                  placeholder="2024"
                  value={formData.year}
                  onChange={handleChange("year")}
                  className={`${inputClass} tabular-nums`}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="pages"
                className="flex items-center justify-between text-[13px] leading-[18px] font-medium text-on-surface"
              >
                <span>Jumlah Halaman</span>
                <span className="text-[12px] font-normal text-on-surface-variant">
                  Opsional
                </span>
              </label>
              <input
                id="pages"
                type="number"
                min="0"
                placeholder="0"
                value={formData.pages}
                onChange={handleChange("pages")}
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div className="space-y-1">
              <span className="block text-[13px] leading-[18px] font-medium text-on-surface">
                Status Bacaan
              </span>
              <div
                className="grid grid-cols-1 md:grid-cols-3 gap-2"
                role="radiogroup"
                aria-label="Status bacaan"
              >
                {STATUS_ORDER.map((val) => {
                  const selected = formData.status === val;
                  const theme = STATUS_THEME[val];
                  return (
                    <button
                      key={val}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, status: val }))
                      }
                      className={`px-3 py-2 rounded-md border text-[13px] leading-[18px] font-medium text-center transition-colors cursor-pointer ${
                        selected
                          ? theme.radioSelected
                          : "border-outline-variant bg-surface-container text-on-surface-muted hover:text-on-surface hover:bg-surface-subtle"
                      }`}
                    >
                      {STATUS_LABEL[val]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="coverUrl"
                className="flex items-center justify-between text-[13px] leading-[18px] font-medium text-on-surface"
              >
                <span>Sampul Buku</span>
                <span className="text-[12px] font-normal text-on-surface-variant">
                  Opsional
                </span>
              </label>

              <div className="flex gap-3 items-stretch p-3 border border-outline-variant rounded-md bg-surface">
                <div className="w-16 h-[88px] rounded-sm border border-outline-variant bg-surface-container overflow-hidden shrink-0 flex items-center justify-center text-[11px] text-on-surface-variant text-center px-1">
                  {formData.coverUrl.trim() && !previewError ? (
                    <img
                      src={formData.coverUrl.trim()}
                      alt="Pratinjau sampul"
                      className="w-full h-full object-cover"
                      onError={() => setPreviewError(true)}
                    />
                  ) : (
                    <span>{previewError ? "URL invalid" : "Sampul"}</span>
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileChange}
                      hidden
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-md border border-outline-variant bg-surface-container text-primary text-[12px] leading-[16px] font-medium hover:bg-sage-tint transition-colors cursor-pointer"
                    >
                      Pilih Gambar
                    </button>

                    {formData.coverUrl && (
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveCover(true)}
                        className="px-2 py-1 text-[12px] leading-[16px] font-medium text-danger hover:underline cursor-pointer"
                      >
                        Hapus
                      </button>
                    )}
                  </div>

                  {!isUploadedFile ? (
                    <input
                      id="coverUrl"
                      type="url"
                      placeholder="Atau tempel URL gambar (https://...)"
                      value={formData.coverUrl}
                      onChange={handleChange("coverUrl")}
                      className="w-full rounded-md bg-surface-container border border-outline-variant px-2.5 py-1.5 text-[12px] leading-[16px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  ) : (
                    <span className="text-[12px] leading-[16px] text-on-surface-variant">
                      Gambar siap disimpan.
                    </span>
                  )}

                  {uploadError && (
                    <span className="text-[12px] leading-[16px] text-danger">
                      {uploadError}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <footer className="shrink-0 px-5 py-3 md:px-6 md:py-4 border-t border-outline-variant bg-surface-container flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md bg-surface-container border border-outline-variant text-[13px] leading-[18px] font-medium text-on-surface hover:bg-surface-subtle transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-md bg-primary text-on-primary text-[13px] leading-[18px] font-medium hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-opacity disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting ? "Menyimpan..." : "Simpan"}
            </button>
          </footer>
        </form>
      </div>

      {pendingPayload && (
        <ConfirmDialog
          title="Simpan Perubahan Buku?"
          message={`Perubahan pada data buku "${pendingPayload.title}" akan disimpan.`}
          confirmLabel="Simpan Perubahan"
          loading={submitting}
          onCancel={() => setPendingPayload(null)}
          onConfirm={() => persistBook(pendingPayload)}
        />
      )}

      {confirmRemoveCover && (
        <ConfirmDialog
          title="Hapus Sampul Buku?"
          message="Sampul buku akan dihapus saat Anda menekan Simpan."
          confirmLabel="Hapus Sampul"
          danger
          onCancel={() => setConfirmRemoveCover(false)}
          onConfirm={() => {
            setFormData((prev) => ({ ...prev, coverUrl: "" }));
            setPreviewError(false);
            setUploadError("");
            setConfirmRemoveCover(false);
          }}
        />
      )}
    </div>
  );
}
