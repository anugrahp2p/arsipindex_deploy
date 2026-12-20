import { useEffect, useRef, useState } from "react";
import { sendChatMessage } from "../api/books";

const MAX_LENGTH = 500;

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading, open]);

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
    <div className="chat-widget">
      {open && (
        <section className="chat-panel" aria-label="Asisten rekomendasi buku">
          <header className="chat-header">
            <span className="chat-title">Rekomendasi Buku</span>
            <button
              type="button"
              className="chat-close"
              onClick={() => setOpen(false)}
              aria-label="Tutup chat"
            >
              &times;
            </button>
          </header>

          <div className="chat-messages" ref={listRef}>
            {messages.length === 0 && !loading && (
              <p className="chat-empty">
                Tanyakan rekomendasi bacaan berdasarkan koleksi Anda, misalnya
                &quot;Buku apa yang sebaiknya saya baca berikutnya?&quot;
              </p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`chat-bubble chat-bubble-${m.role}`}>
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="chat-bubble chat-bubble-assistant chat-typing">
                Sedang berpikir...
              </div>
            )}
          </div>

          {error && (
            <div className="chat-error" role="alert">
              {error}
            </div>
          )}

          <form className="chat-form" onSubmit={handleSubmit}>
            <textarea
              className="chat-input"
              rows={2}
              value={input}
              maxLength={MAX_LENGTH}
              placeholder="Tulis pertanyaan..."
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || input.trim().length === 0}
            >
              Kirim
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="chat-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {open ? "Tutup" : "Tanya AI"}
      </button>
    </div>
  );
}
