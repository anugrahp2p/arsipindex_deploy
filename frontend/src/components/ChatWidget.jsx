import { useEffect, useRef, useState } from "react";
import { sendChatMessage } from "../api/books";
import { BotIcon, CloseIcon } from "./Icons";

const MAX_LENGTH = 500;

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const prevOverflow = document.body.style.overflow;
    if (isMobile) document.body.style.overflow = "hidden";

    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      if (isMobile) document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const submit = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setError("");
    setLoading(true);
    try {
      const { reply } = await sendChatMessage(text);
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submit();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-on-surface/30 backdrop-blur-[2px] flex items-end md:inset-auto md:bottom-24 md:right-6 md:bg-transparent md:backdrop-blur-none md:block"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Chat AI"
            className="w-full max-h-[88vh] h-[72vh] rounded-t-2xl border-t border-outline-variant bg-surface-container shadow-xl flex flex-col overflow-hidden md:w-[360px] md:h-[440px] md:max-h-[70vh] md:rounded-lg md:border md:shadow-lg"
          >
            <div
              className="md:hidden w-9 h-1 rounded-full bg-outline-variant mx-auto mt-3 mb-1 shrink-0"
              aria-hidden="true"
            />

            <header className="px-4 py-3 border-b border-outline-variant bg-surface-container flex items-center justify-between gap-2 shrink-0">
              <h2 className="text-[15px] md:text-[14px] leading-[20px] font-semibold text-on-surface">
                Chat AI
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup chat"
                className="w-8 h-8 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-subtle transition-colors cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </header>

            <div
              ref={listRef}
              className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 bg-surface"
            >
              {messages.length === 0 && !loading && (
                <div className="h-full flex items-center justify-center">
                  <p className="text-[13px] leading-[18px] text-on-surface-variant text-center">
                    Mintalah rekomendasi buku
                  </p>
                </div>
              )}

              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] rounded-md px-3 py-2 text-[13px] leading-[19px] whitespace-pre-wrap break-words ${
                    m.role === "user"
                      ? "ml-auto bg-primary text-on-primary"
                      : "mr-auto bg-surface-container border border-outline-variant text-on-surface"
                  }`}
                >
                  {m.text}
                </div>
              ))}

              {loading && (
                <div className="mr-auto rounded-md px-3 py-2 bg-surface-container border border-outline-variant text-[13px] leading-[19px] text-on-surface-variant">
                  Memproses...
                </div>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="px-4 py-2 bg-danger-tint border-t border-danger-border text-[12px] leading-[16px] text-danger shrink-0"
              >
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="p-3 bg-surface-container border-t border-outline-variant flex items-end gap-2 shrink-0"
            >
              <textarea
                rows={2}
                value={input}
                maxLength={MAX_LENGTH}
                placeholder="Mintalah rekomendasi buku"
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
                aria-label="Mintalah rekomendasi buku"
                className="flex-1 rounded-md bg-surface-container border border-outline-variant px-3 py-2 text-[13px] leading-[18px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={loading || input.trim().length < 2}
                className="px-4 py-2 rounded-md bg-primary text-on-primary text-[13px] leading-[18px] font-medium hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-opacity disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shrink-0"
              >
                Kirim
              </button>
            </form>
          </section>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`fixed bottom-5 right-4 md:bottom-6 md:right-6 z-30 items-center justify-center gap-2 md:gap-3 rounded-full bg-primary text-on-primary px-4 py-2.5 text-[13px] leading-[18px] md:px-7 md:py-4 md:text-[16px] md:leading-[22px] font-semibold shadow-lg hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-opacity cursor-pointer ${
          open ? "hidden md:inline-flex" : "inline-flex"
        }`}
      >
        {open ? (
          <>
            <CloseIcon className="w-5 h-5 md:w-6 md:h-6" />
            <span>Tutup</span>
          </>
        ) : (
          <>
            <BotIcon className="w-5 h-5 md:w-6 md:h-6" />
            <span>Chat AI</span>
          </>
        )}
      </button>
    </>
  );
}
