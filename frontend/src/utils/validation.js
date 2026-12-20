const MAX_NOTE_LENGTH = 5000;
const MAX_PAGE_NUMBER = 100000;

export function validateNoteInput({ content, pageNumber } = {}) {
  const trimmedContent = typeof content === "string" ? content.trim() : "";
  if (!trimmedContent) {
    return { valid: false, error: "Isi catatan tidak boleh kosong." };
  }
  if (trimmedContent.length > MAX_NOTE_LENGTH) {
    return {
      valid: false,
      error: `Isi catatan maksimal ${MAX_NOTE_LENGTH} karakter.`,
    };
  }

  const rawPage =
    pageNumber === null || pageNumber === undefined
      ? ""
      : String(pageNumber).trim();

  if (!rawPage) {
    return {
      valid: true,
      data: { content: trimmedContent, pageNumber: null },
    };
  }

  if (!/^\d+$/.test(rawPage)) {
    return { valid: false, error: "Nomor halaman harus berupa angka." };
  }

  const parsedPage = parseInt(rawPage, 10);
  if (parsedPage < 1 || parsedPage > MAX_PAGE_NUMBER) {
    return {
      valid: false,
      error: `Nomor halaman harus antara 1 dan ${MAX_PAGE_NUMBER}.`,
    };
  }

  return {
    valid: true,
    data: { content: trimmedContent, pageNumber: parsedPage },
  };
}
