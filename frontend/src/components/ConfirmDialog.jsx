import { useEffect } from "react";

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = "Ya, Lanjutkan",
  cancelLabel = "Batal",
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [loading, onCancel]);

  return (
    <div
      className="fixed inset-0 z-[60] bg-on-surface/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel();
      }}
    >
      <div className="w-full max-w-sm bg-surface-container border border-outline-variant rounded-lg shadow-xl p-5 md:p-6 space-y-4">
        <div className="space-y-1.5">
          <h3
            id="confirm-dialog-title"
            className="text-[16px] leading-[22px] font-semibold text-on-surface"
          >
            {title}
          </h3>
          <p
            id="confirm-dialog-desc"
            className="text-[13px] leading-[19px] text-on-surface-variant"
          >
            {message}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-4 py-2 rounded-md bg-surface-container border border-outline-variant text-[13px] leading-[18px] font-medium text-on-surface hover:bg-surface-subtle transition-colors disabled:opacity-55 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-md text-[13px] leading-[18px] font-medium text-on-primary transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-55 cursor-pointer ${
              danger
                ? "bg-danger focus-visible:outline-danger"
                : "bg-primary focus-visible:outline-primary"
            }`}
          >
            {loading ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
