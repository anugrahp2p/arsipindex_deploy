import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon } from "./Icons";

export default function GenreSelect({
  id,
  value,
  options,
  onChange,
  includeAllOption = false,
  allLabel = "Semua genre",
  ariaLabel,
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleEsc = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc, true);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc, true);
    };
  }, [open]);

  const items = includeAllOption
    ? [{ value: "", label: allLabel }, ...options.map((opt) => ({ value: opt, label: opt }))]
    : options.map((opt) => ({ value: opt, label: opt }));

  const currentLabel =
    items.find((item) => item.value === value)?.label ??
    (includeAllOption ? allLabel : value);

  return (
    <div className={`relative w-full ${className}`} ref={ref}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 rounded-md bg-surface-container border border-outline-variant px-3 py-2 text-[14px] leading-[20px] text-on-surface hover:border-on-surface-variant/40 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors cursor-pointer"
      >
        <span className="truncate text-left">{currentLabel}</span>
        <ChevronDownIcon className="w-4 h-4 text-on-surface-variant shrink-0" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel ?? "Pilih genre"}
          className="absolute left-0 right-0 mt-1.5 max-h-[184px] overflow-y-auto rounded-md bg-surface-container border border-outline-variant shadow-lg py-1 z-30"
        >
          {items.map((item) => {
            const selected = item.value === value;
            return (
              <button
                key={item.value || "__all__"}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  setOpen(false);
                  onChange(item.value);
                }}
                className={`w-full px-3 py-2 text-left text-[13px] leading-[18px] transition-colors cursor-pointer ${
                  selected
                    ? "bg-sage-tint text-primary font-medium"
                    : "text-on-surface hover:bg-surface-subtle"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
