import { useEffect, useState } from "react";

// Mengembalikan value yang baru berubah setelah `delay` ms tidak ada perubahan.
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return debounced;
}
