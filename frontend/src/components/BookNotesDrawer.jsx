import { useEffect, useRef, useState } from "react";
import {
  createNote,
  deleteNote,
  fetchNotes,
  updateNote,
} from "../api/notes";
import { formatShortDate } from "../utils/format";
import { validateNoteInput } from "../utils/validation";
import ConfirmDialog from "./ConfirmDialog";
import { CloseIcon, NotesIcon, QuoteIcon } from "./Icons";

export default function BookNotesDrawer({ book, onClose, onCountChange }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [noteType, setNoteType] = useState("NOTE");
  const [pageNumber, setPageNumber] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [pendingUpdate, setPendingUpdate] = useState(null);
  const bodyScrollRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetchNotes(book.id)
      .then((list) => {
        if (!active) return;
        setNotes(list);
        onCountChange(book.id, list.length);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [book.id, onCountChange]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && !confirmDeleteId && !pendingUpdate) onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose, confirmDeleteId, pendingUpdate]);

  const resetForm = () => {
    setEditingId(null);
    setNoteType("NOTE");
    setPageNumber("");
    setContent("");
  };

  const handleStartEdit = (note) => {
    setEditingId(note.id);
    setNoteType(note.type);
    setPageNumber(note.pageNumber ? String(note.pageNumber) : "");
    setContent(note.content);
    setError("");
    bodyScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const persistNote = async (payload, targetId) => {
    setSubmitting(true);
    setError("");
    try {
      if (targetId) {
        const updated = await updateNote(targetId, payload);
        setNotes((prev) =>
          prev.map((item) => (item.id === targetId ? updated : item)),
        );
      } else {
        const created = await createNote(book.id, payload);
        setNotes((prev) => {
          const next = [created, ...prev];
          onCountChange(book.id, next.length);
          return next;
        });
      }
      setPendingUpdate(null);
      resetForm();
    } catch (err) {
      setPendingUpdate(null);
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = validateNoteInput({ content, pageNumber });
    if (!result.valid) {
      setError(result.error);
      return;
    }

    const payload = {
      type: noteType,
      content: result.data.content,
      pageNumber: result.data.pageNumber,
    };

    if (editingId) {
      setPendingUpdate({ id: editingId, payload });
      return;
    }

    await persistNote(payload, null);
  };

  const handleDelete = async (noteId) => {
    setError("");
    try {
      await deleteNote(noteId);
      setNotes((prev) => {
        const next = prev.filter((item) => item.id !== noteId);
        onCountChange(book.id, next.length);
        return next;
      });
      if (editingId === noteId) resetForm();
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-on-surface/30 backdrop-blur-[2px] flex items-end md:items-stretch md:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="catatan-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !confirmDeleteId && !pendingUpdate) {
          onClose();
        }
      }}
    >
      <aside className="w-full max-h-[88vh] rounded-t-2xl border-t border-outline-variant bg-surface-container shadow-xl flex flex-col overflow-hidden md:w-[420px] md:max-w-full md:h-full md:max-h-none md:rounded-none md:border-t-0 md:border-l">
        <div
          className="md:hidden w-9 h-1 rounded-full bg-outline-variant mx-auto mt-3 mb-1 shrink-0"
          aria-hidden="true"
        />

        <header className="px-4 py-3 md:px-6 md:py-4 border-b border-outline-variant flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2
              id="catatan-drawer-title"
              className="text-[16px] leading-[22px] tracking-[-0.015em] font-semibold text-on-surface"
            >
              Catatan Buku
            </h2>
            <p className="text-[13px] leading-[18px] text-on-surface-variant mt-0.5 truncate">
              {book.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel catatan buku"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors shrink-0 cursor-pointer"
          >
            <CloseIcon />
          </button>
        </header>

        <div
          ref={bodyScrollRef}
          className="flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-5 space-y-5"
        >
          <section
            aria-label={editingId ? "Edit Catatan" : "Tambah Catatan"}
            className="bg-surface-container border border-outline-variant rounded-lg p-4 space-y-3"
          >
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] leading-[18px] font-medium text-on-surface">
                  {editingId ? "Edit Catatan" : "Tambah Catatan"}
                </span>

                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="note-page-input"
                    className="text-[12px] leading-[16px] font-medium text-on-surface-variant"
                  >
                    Hal.
                  </label>
                  <input
                    id="note-page-input"
                    type="text"
                    inputMode="numeric"
                    placeholder="45"
                    value={pageNumber}
                    onChange={(e) =>
                      setPageNumber(e.target.value.replace(/\D/g, ""))
                    }
                    className="w-[72px] rounded-md bg-surface-container border border-outline-variant px-2 py-1 text-[13px] leading-[18px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
                  />
                </div>
              </div>

              <div
                role="radiogroup"
                aria-label="Jenis catatan"
                className="grid grid-cols-2 w-full rounded-full bg-surface-container border border-outline-variant shadow-sm overflow-hidden"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={noteType === "NOTE"}
                  onClick={() => setNoteType("NOTE")}
                  className={`w-full inline-flex items-center justify-center px-3 py-2 rounded-full text-[12px] leading-[16px] font-medium transition-colors cursor-pointer ${
                    noteType === "NOTE"
                      ? "bg-primary text-on-primary"
                      : "bg-transparent text-on-surface-muted hover:text-on-surface"
                  }`}
                >
                  Catatan
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={noteType === "QUOTE"}
                  onClick={() => setNoteType("QUOTE")}
                  className={`w-full inline-flex items-center justify-center px-3 py-2 rounded-full text-[12px] leading-[16px] font-medium transition-colors cursor-pointer ${
                    noteType === "QUOTE"
                      ? "bg-primary text-on-primary"
                      : "bg-transparent text-on-surface-muted hover:text-on-surface"
                  }`}
                >
                  Kutipan
                </button>
              </div>

              <div>
                <label htmlFor="note-body-input" className="sr-only">
                  Isi catatan atau kutipan
                </label>
                <textarea
                  id="note-body-input"
                  rows={3}
                  placeholder="Tulis catatan atau kutipan penting..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full rounded-md bg-surface-container border border-outline-variant px-3 py-2 text-[13px] leading-[18px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>

              {error && (
                <div
                  className="rounded-md bg-danger-tint border border-danger-border px-3 py-2 text-[12px] leading-[16px] text-danger"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center justify-center px-3 py-1.5 rounded-md bg-surface-container border border-outline-variant text-on-surface text-[12px] leading-[16px] font-medium hover:bg-surface-subtle transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center px-4 py-1.5 rounded-md bg-primary text-on-primary text-[12px] leading-[16px] font-medium hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-opacity disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submitting
                    ? "Menyimpan..."
                    : editingId
                      ? "Perbarui"
                      : "Simpan"}
                </button>
              </div>
            </form>
          </section>

          <section aria-label="Riwayat Catatan" className="space-y-3">
            <h3 className="text-[12px] leading-[16px] font-medium text-on-surface-muted uppercase tracking-wide">
              Riwayat Catatan ({notes.length})
            </h3>

            {loading ? (
              <div className="bg-surface rounded-lg border border-dashed border-outline-variant p-6 text-center">
                <p className="text-[13px] leading-[18px] text-on-surface-variant">
                  Memuat catatan...
                </p>
              </div>
            ) : notes.length === 0 ? (
              <div className="bg-surface rounded-lg border border-dashed border-outline-variant p-6 text-center">
                <p className="text-[13px] leading-[18px] text-on-surface-variant">
                  Belum ada catatan untuk buku ini.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {notes.map((note) => {
                  const isQuote = note.type === "QUOTE";
                  return (
                    <article
                      key={note.id}
                      className={`border border-outline-variant rounded-lg p-4 space-y-2 ${
                        isQuote ? "bg-quote-tint" : "bg-surface-container"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 text-[12px] leading-[16px] font-medium ${
                              isQuote
                                ? "text-primary"
                                : "text-on-surface-variant"
                            }`}
                          >
                            {isQuote ? <QuoteIcon /> : <NotesIcon />}
                            <span>{isQuote ? "Kutipan" : "Catatan"}</span>
                          </span>
                          {note.pageNumber && (
                            <span className="text-[12px] leading-[16px] font-medium text-on-surface-muted tabular-nums">
                              Hal. {note.pageNumber}
                            </span>
                          )}
                        </div>
                        <span className="text-[12px] leading-[16px] text-on-surface-variant tabular-nums">
                          {formatShortDate(note.createdAt)}
                        </span>
                      </div>

                      {isQuote ? (
                        <blockquote className="text-[14px] leading-[20px] text-on-surface italic whitespace-pre-wrap break-words">
                          &ldquo;{note.content}&rdquo;
                        </blockquote>
                      ) : (
                        <p className="text-[13px] leading-[18px] text-on-surface whitespace-pre-wrap break-words">
                          {note.content}
                        </p>
                      )}

                      <div className="flex items-center justify-end gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(note)}
                          className="text-[12px] leading-[16px] font-medium text-on-surface-muted hover:text-on-surface transition-colors cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(note.id)}
                          className="text-[12px] leading-[16px] font-medium text-on-surface-muted hover:text-danger transition-colors cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </aside>

      {pendingUpdate && (
        <ConfirmDialog
          title="Simpan Perubahan Catatan?"
          message="Perubahan pada catatan ini akan disimpan."
          confirmLabel="Simpan Perubahan"
          loading={submitting}
          onCancel={() => setPendingUpdate(null)}
          onConfirm={() => persistNote(pendingUpdate.payload, pendingUpdate.id)}
        />
      )}

      {confirmDeleteId && (
        <ConfirmDialog
          title="Hapus Catatan?"
          message="Catatan ini akan dihapus permanen."
          confirmLabel="Hapus Catatan"
          danger
          onCancel={() => setConfirmDeleteId(null)}
          onConfirm={() => handleDelete(confirmDeleteId)}
        />
      )}
    </div>
  );
}
