import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header";
import StatsBar from "./components/StatsBar";
import FilterBar from "./components/FilterBar";
import BookList from "./components/BookList";
import BookForm from "./components/BookForm";
import ProfileSettings from "./components/ProfileSettings";
import BookNotesDrawer from "./components/BookNotesDrawer";
import ChatWidget from "./components/ChatWidget";
import LoginPage from "./components/LoginPage";
import { clearSession, getToken, getUser } from "./api/auth";
import {
  createBook,
  deleteBook,
  fetchBooks,
  fetchStats,
  updateBook,
} from "./api/books";

const EMPTY_FILTERS = { status: "", category: "", search: "" };
const EMPTY_STATS = { total: 0, selesai: 0, sedang: 0, rencana: 0 };

function readCache(userId) {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(`arsipindex_cache_${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !Array.isArray(parsed?.books) ||
      !parsed?.stats ||
      typeof parsed.stats !== "object"
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(userId, books, stats) {
  if (!userId) return;
  try {
    localStorage.setItem(
      `arsipindex_cache_${userId}`,
      JSON.stringify({ books, stats }),
    );
  } catch {
    return;
  }
}

function Dashboard({ user, onUserUpdated, onLogout }) {
  const userId = user?.id;
  const [initialCache] = useState(() => readCache(userId));

  const [books, setBooks] = useState(() => initialCache?.books ?? []);
  const [stats, setStats] = useState(() => initialCache?.stats ?? EMPTY_STATS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(() => !initialCache);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [modalBook, setModalBook] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notesBook, setNotesBook] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [list, summary] = await Promise.all([
        fetchBooks(filters),
        fetchStats(),
      ]);
      if (!Array.isArray(list) || !summary || typeof summary !== "object") {
        throw new Error("Respons server tidak valid. Pastikan backend berjalan.");
      }
      setBooks(list);
      setStats(summary);
      setError("");
      if (!filters.status && !filters.category && !filters.search) {
        writeCache(userId, list, summary);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, userId]);

  useEffect(() => {
    let active = true;
    const run = () => {
      Promise.all([fetchBooks(filters), fetchStats()])
        .then(([list, summary]) => {
          if (!active) return;
          if (!Array.isArray(list) || !summary || typeof summary !== "object") {
            throw new Error(
              "Respons server tidak valid. Pastikan backend berjalan.",
            );
          }
          setBooks(list);
          setStats(summary);
          setError("");
          if (!filters.status && !filters.category && !filters.search) {
            writeCache(userId, list, summary);
          }
        })
        .catch((err) => {
          if (active) setError(err.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };

    if (!filters.search) {
      run();
      return () => {
        active = false;
      };
    }
    const t = setTimeout(run, 220);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [filters, userId]);

  const runAction = useCallback(
    async (action, successMessage) => {
      try {
        await action();
        await loadData();
        if (successMessage) showToast(successMessage);
      } catch (err) {
        setError(err.message);
        throw err;
      }
    },
    [loadData, showToast],
  );

  const handleSaveBook = useCallback(
    (payload, bookId) => {
      if (bookId) {
        return runAction(
          () => updateBook(bookId, payload),
          "Perubahan buku disimpan.",
        );
      }
      return runAction(
        () => createBook(payload),
        "Buku ditambahkan ke koleksi.",
      );
    },
    [runAction],
  );

  const handleChangeStatus = useCallback(
    (bookId, status) =>
      runAction(
        () => updateBook(bookId, { status }),
        "Status bacaan diperbarui.",
      ).catch(() => {}),
    [runAction],
  );

  const handleDeleteBook = useCallback(
    (id) =>
      runAction(() => deleteBook(id), "Buku dihapus dari arsip.").catch(
        () => {},
      ),
    [runAction],
  );

  const handleEditBook = useCallback((book) => setModalBook(book), []);
  const handleOpenNotes = useCallback((book) => setNotesBook(book), []);
  const handleResetFilter = useCallback(() => setFilters(EMPTY_FILTERS), []);

  const handleSelectStatusFilter = (status) => {
    setFilters((prev) => ({
      ...prev,
      status: prev.status === status ? "" : status,
    }));
  };

  const handleNoteCountChange = useCallback((bookId, count) => {
    setBooks((prev) =>
      prev.map((book) =>
        book.id === bookId
          ? { ...book, _count: { ...(book._count ?? {}), notes: count } }
          : book,
      ),
    );
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        onOpenAdd={() => setModalBook("create")}
        onOpenProfile={() => setProfileOpen(true)}
        user={user}
        onLogout={onLogout}
      />

      <main className="w-full max-w-5xl mx-auto px-4 py-4 pb-24 md:px-8 md:py-6 space-y-4">
        <StatsBar
          stats={stats}
          activeStatus={filters.status}
          visibleCount={books.length}
          loading={loading}
          onSelectStatus={handleSelectStatusFilter}
        />

        <section aria-label="Daftar Buku" className="space-y-4">
          <FilterBar filters={filters} onChange={setFilters} />

          {error && (
            <div
              className="rounded-md bg-danger-tint border border-danger-border px-3.5 py-2.5 text-[13px] leading-[18px] text-danger"
              role="alert"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="bg-surface-container border border-dashed border-outline-variant rounded-lg px-6 py-12 text-center">
              <p className="text-[13px] leading-[18px] text-on-surface-variant">
                Memuat koleksi...
              </p>
            </div>
          ) : (
            <BookList
              key={`${filters.status}-${filters.category}-${filters.search}`}
              books={books}
              hasActiveFilter={Boolean(
                filters.status || filters.category || filters.search,
              )}
              onResetFilter={handleResetFilter}
              onEditBook={handleEditBook}
              onDeleteBook={handleDeleteBook}
              onChangeStatus={handleChangeStatus}
              onOpenNotes={handleOpenNotes}
            />
          )}
        </section>
      </main>

      <ChatWidget />

      {modalBook && (
        <BookForm
          key={modalBook === "create" ? "create" : modalBook.id}
          initialBook={modalBook === "create" ? null : modalBook}
          onClose={() => setModalBook(null)}
          onSubmitBook={handleSaveBook}
        />
      )}

      {profileOpen && (
        <ProfileSettings
          user={user}
          onClose={() => setProfileOpen(false)}
          onUserUpdated={onUserUpdated}
          onSuccess={showToast}
        />
      )}

      {notesBook && (
        <BookNotesDrawer
          book={notesBook}
          onClose={() => setNotesBook(null)}
          onCountChange={handleNoteCountChange}
        />
      )}

      {toast && (
        <div
          className="fixed bottom-20 left-4 right-4 md:left-auto md:right-6 md:bottom-20 z-50 rounded-md bg-on-surface text-on-primary px-4 py-2.5 text-[13px] leading-[18px] font-medium shadow-lg text-center md:text-left"
          role="status"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(() =>
    getToken() ? { user: getUser() } : null,
  );

  useEffect(() => {
    const handleExpired = () => setSession(null);
    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, []);

  const handleUserUpdated = useCallback((updatedUser) => {
    setSession((prev) => (prev ? { ...prev, user: updatedUser } : prev));
  }, []);

  const handleLogout = () => {
    clearSession();
    setSession(null);
  };

  if (!session) {
    return <LoginPage onAuthenticated={setSession} />;
  }

  return (
    <Dashboard
      user={session.user}
      onUserUpdated={handleUserUpdated}
      onLogout={handleLogout}
    />
  );
}
