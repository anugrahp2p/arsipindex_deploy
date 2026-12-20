import { useState } from "react";
import BookCard from "./BookCard";

const PAGE_SIZE = 10;

export default function BookList({
  books,
  hasActiveFilter,
  onResetFilter,
  onEditBook,
  onDeleteBook,
  onChangeStatus,
  onOpenNotes,
}) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  if (books.length === 0) {
    return (
      <div className="bg-surface-container border border-dashed border-outline-variant rounded-lg px-6 py-12 text-center">
        <h3 className="text-[15px] leading-[22px] font-semibold text-on-surface">
          {hasActiveFilter
            ? "Tidak ada buku yang cocok"
            : "Belum ada koleksi buku"}
        </h3>
        <p className="text-[13px] leading-[18px] text-on-surface-variant mt-1">
          {hasActiveFilter
            ? "Ubah kata kunci pencarian atau atur ulang filter yang aktif."
            : 'Klik "Tambah Buku" untuk mulai mencatat literatur.'}
        </p>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={onResetFilter}
            className="mt-4 inline-flex items-center justify-center px-4 py-2 rounded-md bg-surface-container border border-outline-variant text-[13px] leading-[18px] font-medium text-on-surface hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            Reset Filter
          </button>
        )}
      </div>
    );
  }

  const visibleBooks = books.slice(0, visibleCount);
  const remaining = books.length - visibleBooks.length;

  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {visibleBooks.map((book, index) => (
          <BookCard
            key={book.id}
            book={book}
            eagerCover={index < 3}
            highPriorityCover={index === 0}
            onEditBook={onEditBook}
            onDeleteBook={onDeleteBook}
            onChangeStatus={onChangeStatus}
            onOpenNotes={onOpenNotes}
          />
        ))}
      </ul>

      {remaining > 0 && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="px-4 py-2 rounded-md bg-surface-container border border-outline-variant text-[13px] leading-[18px] font-medium text-on-surface hover:bg-surface-subtle transition-colors cursor-pointer tabular-nums"
          >
            Tampilkan lebih banyak ({remaining} tersisa)
          </button>
        </div>
      )}
    </div>
  );
}
