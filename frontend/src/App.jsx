import { useCallback, useEffect, useState } from "react";
import { useDebounce } from "./hooks/useDebounce";
import Header from "./components/Header";
import StatsBar from "./components/StatsBar";
import BookForm from "./components/BookForm";
import FilterBar from "./components/FilterBar";
import BookList from "./components/BookList";
import LoginPage from "./components/LoginPage";
import ChatWidget from "./components/ChatWidget";
import { clearSession, getToken, getUser } from "./api/auth";
import {
  createBook,
  deleteBook,
  fetchBooks,
  fetchStats,
  updateBook,
} from "./api/books";
import "./App.css";

const EMPTY_FILTERS = { status: "", category: "", search: "" };

function Dashboard({ user, onLogout }) {
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    selesai: 0,
    sedang: 0,
    rencana: 0,
  });
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [modalBook, setModalBook] = useState(null);

  // Debounce: request ke server baru dikirim setelah user berhenti mengetik 400 ms.
  const debouncedSearch = useDebounce(filters.search, 400);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [list, summary] = await Promise.all([
        fetchBooks({
          status: filters.status,
          category: filters.category,
          search: debouncedSearch,
        }),
        fetchStats(),
      ]);
      setBooks(list);
      setStats(summary);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters.status, filters.category, debouncedSearch]);

  useEffect(() => {
    const t = setTimeout(loadData, 0);
    return () => clearTimeout(t);
  }, [loadData]);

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

  const handleSaveBook = (payload, bookId) => {
    if (bookId) {
      return runAction(
        () => updateBook(bookId, payload),
        "Perubahan buku disimpan.",
      );
    }
    return runAction(() => createBook(payload), "Buku ditambahkan ke koleksi.");
  };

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

  const handleSelectStatusFilter = (status) => {
    setFilters((prev) => ({
      ...prev,
      status: prev.status === status ? "" : status,
    }));
  };

  return (
    <div className="layout-container">
      <Header
        onOpenAdd={() => setModalBook("create")}
        user={user}
        onLogout={onLogout}
      />

      <main>
        <StatsBar
          stats={stats}
          activeStatus={filters.status}
          onSelectStatus={handleSelectStatusFilter}
        />

        <section aria-label="Daftar Buku">
          <div className="workspace-header">
            <h2 className="section-title">Daftar Buku</h2>
            {!loading && (
              <span className="result-count">
                {books.length} dari {stats.total} buku
              </span>
            )}
          </div>

          <FilterBar filters={filters} onChange={setFilters} />

          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div className="empty-state-card">
              <p className="empty-desc">Memuat koleksi...</p>
            </div>
          ) : (
            <BookList
              books={books}
              hasActiveFilter={Boolean(
                filters.status || filters.category || filters.search,
              )}
              onResetFilter={() => setFilters(EMPTY_FILTERS)}
              onEditBook={handleEditBook}
              onDeleteBook={handleDeleteBook}
              onChangeStatus={handleChangeStatus}
            />
          )}
        </section>
      </main>

      {modalBook && (
        <BookForm
          key={modalBook === "create" ? "create" : modalBook.id}
          initialBook={modalBook === "create" ? null : modalBook}
          onClose={() => setModalBook(null)}
          onSubmitBook={handleSaveBook}
        />
      )}

      <ChatWidget />

      {toast && (
        <div className="toast-banner" role="status">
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

  // Dipicu api/books.js saat server membalas 401 (token tidak ada/kedaluwarsa).
  useEffect(() => {
    const handleExpired = () => setSession(null);
    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, []);

  const handleLogout = () => {
    clearSession();
    setSession(null);
  };

  if (!session) {
    return <LoginPage onAuthenticated={setSession} />;
  }

  return <Dashboard user={session.user} onLogout={handleLogout} />;
}
