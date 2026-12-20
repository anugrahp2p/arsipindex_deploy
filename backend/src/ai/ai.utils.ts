export const VALID = ['low', 'medium', 'high'] as const;
export type Priority = (typeof VALID)[number];

export function normalizePriority(value: unknown): Priority {
  // 1. jika value bukan string, kembalikan 'medium'
  if (typeof value !== 'string') {
    return 'medium';
  }

  // 2. hapus spasi di awal dan akhir, lalu ubah ke huruf kecil
  const teks = value.trim().toLowerCase();

  // 3. jika hasilnya ada di VALID kembalikan hasil itu, selain itu 'medium'
  if ((VALID as readonly string[]).includes(teks)) {
    return teks as Priority;
  }
  return 'medium';
}

export interface SuggestedPriority {
  priority: Priority;
  reason: string;
}

export function parseAiPriority(data: any): SuggestedPriority {
  // 1. ambil teks jawaban model dari data (optional chaining agar tidak crash)
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') {
    throw new Error('Respons AI kosong');
  }

  // 2. ubah teks JSON menjadi objek
  let parsed: any;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Respons AI tidak valid');
  }

  // 3. reason: jika string, hapus spasi awal/akhir dan potong maksimal 200 karakter
  const reason =
    typeof parsed?.reason === 'string' ? parsed.reason.trim().slice(0, 200) : '';

  return {
    priority: normalizePriority(parsed?.priority),
    reason: reason || 'Tidak ada alasan',
  };
}