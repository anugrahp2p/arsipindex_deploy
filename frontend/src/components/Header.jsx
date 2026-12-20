import { useEffect, useRef, useState } from "react";
import {
  ChevronDownIcon,
  LogoutIcon,
  PlusIcon,
  UserSettingsIcon,
} from "./Icons";

export default function Header({ onOpenAdd, onOpenProfile, user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const name = user?.name?.trim() ?? "";
  const email = user?.email ?? "";
  const avatarUrl = user?.avatarUrl ?? null;
  const initialSource = name || email;
  const initial = initialSource ? initialSource[0].toUpperCase() : "U";

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    const handleEsc = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  return (
    <header className="w-full bg-primary sticky top-0 z-30">
      <div className="w-full max-w-5xl mx-auto px-4 py-3 md:px-8 md:py-4 flex items-center justify-between gap-3 md:gap-4">
        <div className="min-w-0">
          <h1 className="text-[20px] leading-[26px] md:text-[24px] md:leading-[30px] tracking-[-0.025em] font-semibold text-on-primary truncate">
            Arsipindex
          </h1>
          <p className="text-[12px] leading-[16px] md:text-[13px] md:leading-[18px] text-sage-muted truncate md:mt-1">
            <span className="md:hidden">Pelacak Bacaan Digital</span>
            <span className="hidden md:inline">
              Sistem Manajemen Literatur &amp; Pelacak Bacaan Digital
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 md:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAdd}
            className="inline-flex items-center justify-center gap-1 md:gap-2 px-3 py-2 md:px-4 rounded-md bg-surface-container text-primary text-[12px] leading-[16px] md:text-[13px] md:leading-[18px] font-medium hover:bg-sage-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary transition-colors cursor-pointer"
          >
            <PlusIcon className="w-4 h-4 md:hidden" />
            <span>Tambah Buku</span>
          </button>

          <div
            className="hidden md:block w-px h-6 bg-white/20"
            aria-hidden="true"
          />

          <div className="relative inline-block text-left" ref={menuRef}>
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={email ? `Menu akun ${email}` : "Menu akun"}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-full p-1 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-full bg-sage-tint text-primary text-[13px] leading-[18px] font-medium flex items-center justify-center overflow-hidden">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`Avatar ${name || email}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initial
                )}
              </span>
              <ChevronDownIcon className="hidden md:block w-4 h-4 text-sage-muted" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-lg bg-surface-container border border-outline-variant shadow-lg py-1 z-40"
              >
                <div className="px-4 py-2">
                  {name && (
                    <span className="block text-[13px] leading-[18px] font-medium text-on-surface truncate">
                      {name}
                    </span>
                  )}
                  {email && (
                    <span
                      className={`block text-[12px] leading-[16px] text-on-surface-variant truncate ${
                        name ? "mt-0.5" : ""
                      }`}
                    >
                      {email}
                    </span>
                  )}
                </div>

                <div
                  className="border-t border-outline-variant my-1"
                  role="separator"
                />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenProfile();
                  }}
                  className="w-full px-4 py-2 flex items-center gap-2 text-left text-[13px] leading-[18px] font-medium text-on-surface hover:bg-surface transition-colors cursor-pointer"
                >
                  <UserSettingsIcon className="w-4 h-4 text-on-surface-variant" />
                  <span>Pengaturan Profil</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full px-4 py-2 flex items-center gap-2 text-left text-[13px] leading-[18px] font-medium text-on-surface hover:bg-surface transition-colors cursor-pointer"
                >
                  <LogoutIcon className="w-4 h-4 text-on-surface-variant" />
                  <span>Keluar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
