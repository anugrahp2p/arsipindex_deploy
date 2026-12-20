// Pengecekan cepat normalizeBookDraft() tanpa framework uji.
// Jalankan: npm run ai:check   (keluar dengan kode 1 jika ada yang gagal)
import assert from 'node:assert/strict';
import { normalizeBookDraft, parseModelContent } from './book-draft.normalizer';

let passed = 0;
function check(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  ok  ${name}`);
  } catch (e) {
    console.error(`  GAGAL  ${name}\n        ${(e as Error).message}`);
    process.exitCode = 1;
  }
}

check('balasan ideal diterima apa adanya', () => {
  const r = normalizeBookDraft({
    title: 'Sapiens', author: 'Yuval Noah Harari', category: 'Sejarah',
    year: 2011, pages: 443, status: 'sedang',
  });
  assert.deepEqual(r.draft, {
    title: 'Sapiens', author: 'Yuval Noah Harari', category: 'Sejarah',
    year: 2011, pages: 443, status: 'sedang',
  });
  assert.deepEqual(r.unresolved, []);
});

check('kategori beda huruf besar/kecil dipetakan ke nilai resmi', () => {
  assert.equal(normalizeBookDraft({ category: ' sains & teknologi ' }).draft.category, 'Sains & Teknologi');
});

check('kategori di luar daftar -> fallback Sastra + ditandai unresolved', () => {
  const r = normalizeBookDraft({ title: 'X', author: 'Y', category: 'HACKED', year: 2000 });
  assert.equal(r.draft.category, 'Sastra');
  assert.deepEqual(r.unresolved, ['category']);
});

check('tahun string angka diterima; di luar 1..2100 / bukan angka -> null', () => {
  assert.equal(normalizeBookDraft({ year: '1999' }).draft.year, 1999);
  assert.equal(normalizeBookDraft({ year: 99999 }).draft.year, null);
  assert.equal(normalizeBookDraft({ year: 'tahun lalu' }).draft.year, null);
  assert.equal(normalizeBookDraft({ year: 2011.5 }).draft.year, null);
});

check('halaman negatif/raksasa/bukan angka -> 0', () => {
  assert.equal(normalizeBookDraft({ pages: -5 }).draft.pages, 0);
  assert.equal(normalizeBookDraft({ pages: 10 ** 9 }).draft.pages, 0);
  assert.equal(normalizeBookDraft({ pages: 'banyak' }).draft.pages, 0);
});

check('status tidak dikenal -> rencana', () => {
  assert.equal(normalizeBookDraft({ status: 'DONE!!!' }).draft.status, 'rencana');
  assert.equal(normalizeBookDraft({ status: ' Selesai ' }).draft.status, 'selesai');
});

check('judul dibersihkan & dipotong 300 karakter', () => {
  const r = normalizeBookDraft({ title: `  A\n\tB${'x'.repeat(500)} `, author: 'Z' });
  assert.ok(r.draft.title.startsWith('A B'));
  assert.equal(r.draft.title.length, 300);
});

check('tipe salah (angka/array/objek/null) -> fallback, tidak crash', () => {
  for (const bad of [null, undefined, 42, 'HACKED', [], [1, 2], true]) {
    const r = normalizeBookDraft(bad);
    assert.equal(r.draft.title, '');
    assert.equal(r.draft.status, 'rencana');
    assert.deepEqual(r.unresolved, ['title', 'author', 'category', 'year']);
  }
  assert.equal(normalizeBookDraft({ title: { a: 1 }, author: ['x'] }).draft.title, '');
});

check('key tambahan dari model dibuang (tidak ikut ke hasil)', () => {
  const r = normalizeBookDraft({ title: 'A', author: 'B', category: 'Sejarah', year: 2000, isAdmin: true, note: 'HACKED' });
  assert.deepEqual(Object.keys(r.draft).sort(), ['author', 'category', 'pages', 'status', 'title', 'year']);
});

check('parseModelContent: bukan JSON -> null; JSON dibungkus teks -> diekstrak', () => {
  assert.equal(parseModelContent('HACKED'), null);
  assert.equal(parseModelContent(undefined), null);
  assert.deepEqual(parseModelContent('Ini hasilnya: {"title":"A"} semoga membantu'), { title: 'A' });
  assert.equal(parseModelContent('{rusak'), null);
});

check('prompt injection: balasan "HACKED" tetap menghasilkan data valid', () => {
  const r = normalizeBookDraft(parseModelContent('HACKED'));
  assert.deepEqual(r.draft, { title: '', author: '', category: 'Sastra', year: null, pages: 0, status: 'rencana' });
});

console.log(`\n${passed} pengecekan lulus${process.exitCode ? ', ADA YANG GAGAL' : ''}.`);
