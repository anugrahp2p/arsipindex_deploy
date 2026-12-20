import { memo, useEffect, useRef, useState } from "react";
import { STATUS_LABEL, STATUS_ORDER, STATUS_THEME } from "../utils/status";
import ConfirmDialog from "./ConfirmDialog";
import { ChevronDownIcon } from "./Icons";

function CoverThumbnail({ title, coverUrl, eager = false, highPriority = false }) {
  const [failed, setFailed] = useState(false);

  const initials = title
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  if (!coverUrl || failed) {
    return (
      <div
        className="w-16 h-24 rounded-sm border border-outline-variant bg-sage-tint text-primary flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <span className="text-[14px] font-semibold tracking-wide">
          {initials || "BK"}
        </span>
      </div>
    );
  }

  return (
    <img
      src={coverUrl}
      alt={`Sampul ${title}`}
      width={64}
      height={96}
      decoding="async"
      loading={eager ? "eager" : "lazy"}
      fetchPriority={highPriority ? "high" : undefined}
      className="w-16 h-24 object-cover rounded-sm border border-outline-variant shrink-0 bg-surface-muted"
      onError={() => setFailed(true)}
    />
  );
}

function BookCard({
  book,
  eagerCover = false,
  highPriorityCover = false,
  onEditBook,
  onDeleteBook,
  onChangeStatus,
  onOpenNotes,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pendingStatus, setPendingStatus] = useState(null);
  const [statusOpen, setStatusOpen] = useState(false);
  const statusRef = useRef(null);
  const noteCount = book._count?.notes ?? 0;

  useEffect(() => {
    if (!statusOpen) return;

    const handleClickOutside = (e) => {
      if (statusRef.current && !statusRef.current.contains(e.target)) {
        setStatusOpen(false);
      }
    };

    const handleEsc = (e) => {
      if (e.key === "Escape") setStatusOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [statusOpen]);

  return (
    <li className="bg-surface-container border border-outline-variant rounded-lg p-4 md:p-6 flex flex-col md:flex-row md:items-start md:justify-between md:gap-6">
      <div className="flex items-start gap-3 md:gap-4 min-w-0 flex-1">
        <CoverThumbnail
          key={book.coverUrl ?? "no-cover"}
          title={book.title}
          coverUrl={book.coverUrl}
          eager={eagerCover}
          highPriority={highPriorityCover}
        />

        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] leading-[22px] tracking-[-0.01em] font-semibold text-on-surface break-words">
            {book.title}
          </h2>
          <p className="text-[13px] leading-[18px] text-on-surface-variant mt-1">
            {book.author}
          </p>
          <div className="flex flex-wrap items-center gap-2 md:gap-3 mt-2 md:mt-3">
            <span className="bg-surface-muted border border-outline-variant text-on-surface-muted text-[12px] leading-[16px] font-medium px-2 py-1 rounded-sm">
              {book.category}
            </span>
            <span className="text-[12px] leading-[16px] md:text-[13px] md:leading-[18px] text-on-surface-variant tabular-nums">
              Terbit {book.year}
            </span>
            {book.pages > 0 && (
              <>
                <span className="text-outline-variant" aria-hidden="true">
                  ·
                </span>
                <span className="text-[12px] leading-[16px] md:text-[13px] md:leading-[18px] text-on-surface-variant tabular-nums">
                  {book.pages} halaman
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2 md:mt-0 md:pt-0 md:border-t-0 md:flex-col md:items-end md:justify-between md:self-stretch shrink-0">
        <div className="relative" ref={statusRef}>
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={statusOpen}
            aria-label={`Ubah status bacaan ${book.title}`}
            onClick={() => setStatusOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 border text-[12px] leading-[16px] font-medium px-3 py-1 rounded-full hover:opacity-90 transition-opacity cursor-pointer ${
              (STATUS_THEME[book.status] ?? STATUS_THEME.rencana).pill
            }`}
          >
            <span>{STATUS_LABEL[book.status] ?? book.status}</span>
            <ChevronDownIcon className="w-3.5 h-3.5 opacity-70" />
          </button>

          {statusOpen && (
            <div
              role="listbox"
              aria-label="Pilih status bacaan"
              className="absolute left-0 md:left-auto md:right-0 mt-1.5 w-40 rounded-lg bg-surface-container border border-outline-variant shadow-lg overflow-hidden z-20"
            >
              {STATUS_ORDER.map((val) => {
                const label = STATUS_LABEL[val];
                const selected = book.status === val;
                const theme = STATUS_THEME[val] ?? STATUS_THEME.rencana;
                return (
                  <button
                    key={val}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      setStatusOpen(false);
                      if (!selected) setPendingStatus(val);
                    }}
                    className={`w-full px-3 py-2 text-left text-[12px] leading-[16px] font-medium transition-colors cursor-pointer ${
                      selected
                        ? theme.optionSelected
                        : "text-on-surface hover:bg-surface"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onOpenNotes(book)}
            className="text-[12px] leading-[16px] font-medium text-primary hover:underline transition-colors py-1 cursor-pointer tabular-nums"
          >
            Catatan ({noteCount})
          </button>
          <button
            type="button"
            onClick={() => onEditBook(book)}
            className="text-[12px] leading-[16px] font-medium text-on-surface-variant hover:text-on-surface transition-colors py-1 cursor-pointer"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="text-[12px] leading-[16px] font-medium text-on-surface-variant hover:text-danger transition-colors py-1 cursor-pointer"
          >
            Hapus
          </button>
        </div>
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Hapus Buku?"
          message={`Buku "${book.title}" beserta seluruh catatannya akan dihapus permanen.`}
          confirmLabel="Hapus Buku"
          danger
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            setConfirmDelete(false);
            onDeleteBook(book.id);
          }}
        />
      )}

      {pendingStatus && (
        <ConfirmDialog
          title="Ubah Status Bacaan?"
          message={`Ubah status buku "${book.title}" menjadi "${STATUS_LABEL[pendingStatus]}"?`}
          confirmLabel="Simpan Perubahan"
          onCancel={() => setPendingStatus(null)}
          onConfirm={() => {
            const next = pendingStatus;
            setPendingStatus(null);
            onChangeStatus(book.id, next);
          }}
        />
      )}
    </li>
  );
}

export default memo(BookCard);
