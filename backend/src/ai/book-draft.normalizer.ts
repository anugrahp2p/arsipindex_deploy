import { CATEGORIES, STATUSES } from '../books/dto/create-book.dto';

export type BookCategory = (typeof CATEGORIES)[number];
export type BookStatus = (typeof STATUSES)[number];

export interface BookDraft {
  title: string;
  author: string;
  category: BookCategory;
  year: number | null;
  pages: number;
  status: BookStatus;
}

/** Field yang TIDAK bisa dipercaya dari AI dan perlu diisi/diperiksa manusia. */
export type DraftField = 'title' | 'author' | 'category' | 'year';

export interface NormalizedBookDraft {
  draft: BookDraft;
  unresolved: DraftField[];
}

export const FALLBACK_CATEGORY: BookCategory = 'Sastra'; // sama dengan default kolom DB
export const FALLBACK_STATUS: BookStatus = 'rencana';

const MAX_TITLE = 300; // = @MaxLength CreateBookDto.title
const MAX_AUTHOR = 200; // = @MaxLength CreateBookDto.author
const MAX_PAGES = 100000;

/** Buang karakter kontrol, rapikan spasi, potong ke batas panjang. */
function cleanText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function toInt(value: unknown): number | null {
  if (typeof value === 'number' && Number.isInteger(value)) return value;
  if (typeof value === 'string' && /^\s*\d{1,6}\s*$/.test(value)) {
    return parseInt(value, 10);
  }
  return null;
}

/**
 * Mengubah teks balasan mentah model menjadi nilai apa pun yang bisa diperiksa.
 * TIDAK PERNAH melempar error: balasan yang bukan JSON (mis. "HACKED")
 * menghasilkan null, lalu normalizeBookDraft() mengubahnya menjadi fallback.
 */
export function parseModelContent(content: unknown): unknown {
  if (typeof content !== 'string') return null;
  try {
    return JSON.parse(content);
  } catch {
    // Model kadang membungkus JSON dengan teks/markdown: ambil objek terluar.
    const start = content.indexOf('{');
    const end = content.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(content.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

/**
 * normalize(): memvalidasi ULANG setiap field hasil model.
 * - Hanya 6 field yang dikenal yang diambil; key lain / teks tambahan dibuang.
 * - Tipe, panjang, dan nilai enum diperiksa; yang tidak sesuai diganti fallback.
 * - Field wajib (title, author, category, year) yang gagal dicatat di `unresolved`
 *   supaya UI meminta pengguna mengisinya, bukan menebak diam-diam.
 */
export function normalizeBookDraft(raw: unknown): NormalizedBookDraft {
  const obj =
    raw !== null && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const unresolved: DraftField[] = [];

  const title = cleanText(obj.title, MAX_TITLE);
  if (!title) unresolved.push('title');

  const author = cleanText(obj.author, MAX_AUTHOR);
  if (!author) unresolved.push('author');

  const categoryText = cleanText(obj.category, 50).toLowerCase();
  const matchedCategory = CATEGORIES.find((c) => c.toLowerCase() === categoryText);
  if (!matchedCategory) unresolved.push('category');

  const rawYear = toInt(obj.year);
  const year = rawYear !== null && rawYear >= 1 && rawYear <= 2100 ? rawYear : null;
  if (year === null) unresolved.push('year');

  const rawPages = toInt(obj.pages);
  const pages = rawPages !== null && rawPages >= 0 && rawPages <= MAX_PAGES ? rawPages : 0;

  const statusText = cleanText(obj.status, 20).toLowerCase();
  const status = STATUSES.find((s) => s === statusText) ?? FALLBACK_STATUS;

  return {
    draft: {
      title,
      author,
      category: matchedCategory ?? FALLBACK_CATEGORY,
      year,
      pages,
      status,
    },
    unresolved,
  };
}
