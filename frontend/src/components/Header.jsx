export default function Header({ onOpenAdd, user, onLogout }) {
  return (
    <header className="app-header">
      <div>
        <h1 className="brand-title">Arsipindex</h1>
        <p className="subtitle">
          Sistem Manajemen Literatur & Pelacak Bacaan Digital
        </p>
      </div>

      <div className="header-actions">
        {user?.email && <span className="user-chip">{user.email}</span>}
        <button type="button" className="btn-secondary" onClick={onLogout}>
          Keluar
        </button>
        <button type="button" className="btn-primary" onClick={onOpenAdd}>
          Tambah Buku
        </button>
      </div>
    </header>
  );
}
