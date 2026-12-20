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

export type DraftField = 'title' | 'author' | 'category' | 'year';

export interface NormalizedBookDraft {
  draft: BookDraft;
  unresolved: DraftField[];
}

export const FALLBACK_CATEGORY: BookCategory = 'Sastra';
export const FALLBACK_STATUS: BookStatus = 'rencana';

const MAX_TITLE = 300;
const MAX_AUTHOR = 200;
const MAX_PAGES = 100000;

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

export function parseModelContent(content: unknown): unknown {
  if (typeof content !== 'string') return null;
  try {
    return JSON.parse(content);
  } catch {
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
