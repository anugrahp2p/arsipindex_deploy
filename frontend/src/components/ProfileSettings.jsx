import { useEffect, useRef, useState } from "react";
import { saveUser } from "../api/auth";
import { fetchProfile, updatePassword, updateProfile } from "../api/users";
import ConfirmDialog from "./ConfirmDialog";
import { ArrowLeftIcon, CloseIcon } from "./Icons";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png"];

function compressAvatarToDataUrl(file, maxSize = 320, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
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

export default function ProfileSettings({
  user,
  onClose,
  onUserUpdated,
  onSuccess,
}) {
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmSave, setConfirmSave] = useState(null);
  const [confirmDeleteAvatar, setConfirmDeleteAvatar] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetchProfile()
      .then((profile) => {
        if (!active) return;
        setName(profile.name ?? "");
        setEmail(profile.email ?? "");
        setAvatarUrl(profile.avatarUrl ?? null);
        saveUser(profile);
        onUserUpdated(profile);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [onUserUpdated]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e) => {
      if (e.key === "Escape" && !confirmSave && !confirmDeleteAvatar) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [onClose, confirmSave, confirmDeleteAvatar]);

  const initialSource = name.trim() || email.trim();
  const initial = initialSource ? initialSource[0].toUpperCase() : "U";

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setAvatarError("Format foto harus JPG atau PNG.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("Ukuran foto maksimal 2 MB.");
      e.target.value = "";
      return;
    }

    try {
      setAvatarError("");
      const dataUrl = await compressAvatarToDataUrl(file);
      setAvatarUrl(dataUrl);
    } catch (err) {
      setAvatarError(err.message);
    } finally {
      e.target.value = "";
    }
  };

  const persistChanges = async ({ profilePayload, wantsPasswordChange }) => {
    setSubmitting(true);
    try {
      if (Object.keys(profilePayload).length > 0) {
        const updated = await updateProfile(profilePayload);
        saveUser(updated);
        onUserUpdated(updated);
      }

      if (wantsPasswordChange) {
        await updatePassword({
          currentPassword,
          newPassword,
          confirmPassword,
        });
      }

      setConfirmSave(null);
      onSuccess("Perubahan profil disimpan.");
      onClose();
    } catch (err) {
      setConfirmSave(null);
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError("Nama wajib diisi.");
      return;
    }

    if (!trimmedEmail) {
      setError("Email wajib diisi.");
      return;
    }

    const wantsPasswordChange = Boolean(
      currentPassword || newPassword || confirmPassword,
    );

    if (wantsPasswordChange) {
      if (!currentPassword) {
        setError("Masukkan password lama untuk mengganti password.");
        return;
      }
      if (newPassword.length < 8) {
        setError("Password baru minimal 8 karakter.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("Konfirmasi password baru tidak cocok.");
        return;
      }
    }

    const profilePayload = {};
    if (trimmedName !== (user?.name ?? "")) profilePayload.name = trimmedName;
    if (trimmedEmail !== (user?.email ?? "")) {
      profilePayload.email = trimmedEmail;
    }
    if ((avatarUrl ?? null) !== (user?.avatarUrl ?? null)) {
      profilePayload.avatarUrl = avatarUrl ?? null;
    }

    if (Object.keys(profilePayload).length === 0 && !wantsPasswordChange) {
      onClose();
      return;
    }

    setConfirmSave({ profilePayload, wantsPasswordChange });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-surface md:bg-on-surface/40 md:backdrop-blur-sm flex flex-col md:items-center md:justify-center md:p-6 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !confirmSave && !confirmDeleteAvatar) {
          onClose();
        }
      }}
    >
      <div className="w-full h-full md:h-auto md:max-h-[90vh] md:max-w-xl bg-surface md:bg-surface-container md:border md:border-outline-variant md:rounded-lg md:shadow-xl flex flex-col overflow-hidden">
        <header className="w-full shrink-0 bg-primary md:bg-surface-container md:border-b md:border-outline-variant">
          <div className="px-4 py-3 md:px-6 md:py-4 flex items-center justify-between gap-3 md:gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={onClose}
                aria-label="Kembali ke dashboard"
                className="md:hidden w-9 h-9 rounded-full inline-flex items-center justify-center text-on-primary hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
              >
                <ArrowLeftIcon />
              </button>
              <div className="min-w-0">
                <h1
                  id="profile-settings-title"
                  className="text-[18px] leading-[24px] md:text-[20px] md:leading-[26px] tracking-[-0.02em] font-semibold text-on-primary md:text-on-surface truncate"
                >
                  Pengaturan Profil
                </h1>
                <p className="hidden md:block text-[13px] leading-[18px] text-on-surface-variant mt-0.5">
                  Kelola foto, informasi akun, dan kata sandi Arsipindex Anda.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pengaturan profil"
              className="hidden md:inline-flex w-8 h-8 rounded-full items-center justify-center text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors shrink-0 cursor-pointer"
            >
              <CloseIcon />
            </button>
          </div>
        </header>

        <form
          onSubmit={handleSubmit}
          className="flex-1 min-h-0 flex flex-col overflow-hidden"
        >
          <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 md:px-6 md:py-5 space-y-4 md:space-y-5">
            {error && (
              <div
                className="rounded-md bg-danger-tint border border-danger-border px-3.5 py-2.5 text-[13px] leading-[18px] text-danger"
                role="alert"
              >
                {error}
              </div>
            )}

            <section
              aria-label="Foto Profil"
              className="bg-surface-container border border-outline-variant rounded-lg p-4 md:p-0 md:border-0 flex items-center gap-4"
            >
              <div
                role="img"
                aria-label={`Avatar ${name || email}`}
                className="w-[72px] h-[72px] rounded-full bg-sage-tint border border-outline-variant text-primary flex items-center justify-center overflow-hidden shrink-0"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`Foto profil ${name || email}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-[24px] leading-[28px] font-semibold">
                    {initial}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-[13px] leading-[18px] font-medium text-on-surface">
                  Foto Profil
                </span>
                <p className="text-[12px] leading-[16px] text-on-surface-variant">
                  Format JPG atau PNG, maksimal 2 MB.
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={handleFileChange}
                    hidden
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center px-3 py-1 rounded-md bg-surface-container border border-outline-variant text-on-surface text-[12px] leading-[16px] font-medium hover:bg-surface-subtle transition-colors cursor-pointer"
                  >
                    Ganti Foto
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAvatar(true)}
                      className="text-[12px] leading-[16px] font-medium text-danger-muted hover:underline cursor-pointer"
                    >
                      Hapus
                    </button>
                  )}
                </div>
                {avatarError && (
                  <p className="text-[12px] leading-[16px] text-danger mt-0.5">
                    {avatarError}
                  </p>
                )}
              </div>
            </section>

            <hr className="hidden md:block border-outline-variant" />

            <section
              aria-label="Informasi Akun"
              className="bg-surface-container border border-outline-variant rounded-lg p-4 md:p-0 md:border-0 space-y-3"
            >
              <h2 className="text-[15px] leading-[22px] tracking-[-0.01em] font-semibold text-on-surface">
                Informasi Akun
              </h2>

              <div className="space-y-1">
                <label
                  htmlFor="profile-name"
                  className="block text-[13px] leading-[18px] font-medium text-on-surface"
                >
                  Nama
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="profile-email"
                  className="block text-[13px] leading-[18px] font-medium text-on-surface"
                >
                  Email
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
            </section>

            <hr className="hidden md:block border-outline-variant" />

            <section
              aria-label="Ubah Password"
              className="bg-surface-container border border-outline-variant rounded-lg p-4 md:p-0 md:border-0 space-y-3"
            >
              <div>
                <h2 className="text-[15px] leading-[22px] tracking-[-0.01em] font-semibold text-on-surface">
                  Ubah Password
                </h2>
                <p className="text-[12px] leading-[16px] text-on-surface-variant mt-1">
                  Kosongkan jika tidak ingin mengganti password saat ini.
                </p>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="current-password"
                  className="block text-[13px] leading-[18px] font-medium text-on-surface"
                >
                  Password Lama
                </label>
                <input
                  id="current-password"
                  type="password"
                  placeholder="Masukkan password saat ini"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="new-password"
                    className="block text-[13px] leading-[18px] font-medium text-on-surface"
                  >
                    Password Baru
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    placeholder="Minimal 8 karakter"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="confirm-password"
                    className="block text-[13px] leading-[18px] font-medium text-on-surface"
                  >
                    Konfirmasi Password Baru
                  </label>
                  <input
                    id="confirm-password"
                    type="password"
                    placeholder="Ulangi password baru"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </section>
          </div>

          <footer className="shrink-0 bg-surface-container border-t border-outline-variant px-4 py-3 md:px-6 md:py-4 flex items-center gap-3 md:justify-between">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 md:flex-none inline-flex items-center justify-center px-4 py-2 rounded-md bg-surface-container border border-outline-variant text-on-surface text-[13px] leading-[18px] font-medium hover:bg-surface-subtle transition-colors cursor-pointer"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex-1 md:flex-none inline-flex items-center justify-center px-4 py-2 rounded-md bg-primary text-on-primary text-[13px] leading-[18px] font-medium hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-opacity disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </footer>
        </form>
      </div>

      {confirmSave && (
        <ConfirmDialog
          title="Simpan Perubahan Profil?"
          message={
            confirmSave.wantsPasswordChange
              ? "Perubahan informasi akun dan password Anda akan disimpan."
              : "Perubahan informasi profil Anda akan disimpan."
          }
          confirmLabel="Simpan Perubahan"
          loading={submitting}
          onCancel={() => setConfirmSave(null)}
          onConfirm={() => persistChanges(confirmSave)}
        />
      )}

      {confirmDeleteAvatar && (
        <ConfirmDialog
          title="Hapus Foto Profil?"
          message="Foto profil akan dihapus saat Anda menekan Simpan Perubahan."
          confirmLabel="Hapus Foto"
          danger
          onCancel={() => setConfirmDeleteAvatar(false)}
          onConfirm={() => {
            setAvatarUrl(null);
            setAvatarError("");
            setConfirmDeleteAvatar(false);
          }}
        />
      )}
    </div>
  );
}
