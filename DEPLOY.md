# Deployment Arsipindex (Tugas 14)

Platform: Render (backend web service, frontend static site, PostgreSQL terkelola), semuanya diatur lewat `render.yaml`.

## Arsitektur production

```
Browser -> https://arsipindex-web.onrender.com  (static site, React build)
        -> https://arsipindex-api.onrender.com  (NestJS, JWT, CORS)
                -> Render Postgres (koneksi internal, DATABASE_URL)
                -> Groq API (GROQ_API_KEY hanya ada di backend)
```

## Daftar environment variable

| Variabel | Layanan | Asal nilai | Keterangan |
|---|---|---|---|
| `NODE_ENV` | backend | `render.yaml` | `production` mengaktifkan pemeriksaan wajib saat start |
| `DATABASE_URL` | backend | otomatis dari Render Postgres | koneksi internal, tidak pernah ditulis manual |
| `JWT_SECRET` | backend | otomatis (`generateValue`) | acak, minimal 32 karakter |
| `JWT_EXPIRES_IN` | backend | `render.yaml` | `1d` |
| `CORS_ORIGIN` | backend | isi manual | URL frontend, tanpa slash di akhir |
| `GROQ_API_KEY` | backend | isi manual | rahasia, jangan di-commit |
| `GROQ_MODEL` | backend | `render.yaml` | `llama-3.3-70b-versatile` |
| `PORT` | backend | diisi Render | kode membaca `process.env.PORT` |
| `VITE_API_URL` | frontend | isi manual | URL backend; ditanam ke bundle saat build |

## Audit konfigurasi: sebelum vs sesudah

### 1. JWT secret (`backend/src/auth/auth.constants.ts`)

Sebelum:
```ts
export const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-ganti-di-produksi';
```
Masalah: bila variabel lupa diisi di production, server tetap menyala memakai secret yang tertulis di kode (dan di repositori). Siapa pun yang membaca repositori dapat memalsukan token login.

Sesudah:
```ts
const isProduction = process.env.NODE_ENV === 'production';
const secret = process.env.JWT_SECRET?.trim();

if (isProduction && (!secret || secret.length < 32)) {
  throw new Error('JWT_SECRET wajib diisi (minimal 32 karakter) saat NODE_ENV=production.');
}
export const JWT_SECRET = secret || 'dev-only-secret-jangan-dipakai-di-produksi';
```
Di production server menolak start (fail fast) alih-alih berjalan dengan secret lemah.

### 2. Origin CORS dan port (`backend/src/main.ts`)

Sebelum:
```ts
const origins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(',')...
app.enableCors({ origin: origins });
await app.listen(process.env.PORT ?? 3001);
```
Sesudah:
```ts
assertProductionEnv(); // DATABASE_URL, JWT_SECRET, CORS_ORIGIN wajib di production
app.enableCors({
  origin: parseCorsOrigins(process.env.CORS_ORIGIN), // slash di akhir dibuang
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 600,
});
await app.listen(Number(process.env.PORT) || 3001, '0.0.0.0');
```
Default `localhost` tidak lagi bisa lolos diam-diam di production, dan server mendengarkan di `0.0.0.0` agar dapat dijangkau proxy Render.

### 3. Alamat API di frontend (`frontend/src/api/config.js`)

Sebelum (di `books.js` dan `auth.js`):
```js
const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";
```
Sesudah:
```js
const fromEnv = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
export const API_URL = fromEnv || (import.meta.env.DEV ? "http://localhost:3001" : "");
```
Fallback localhost hanya berlaku saat `npm run dev`. Pada build production fallback itu dibuang (terbukti: bundle hasil build tidak memuat `localhost:3001`).

### 4. Nilai lain yang sudah aman dari awal

- `GROQ_API_KEY`, `GROQ_MODEL`, `DATABASE_URL`: dibaca dari `.env` lewat `ConfigService`/`process.env`, bukan dari kode.
- `.env` sudah ada di `.gitignore`; yang masuk repositori hanya `.env.example` berisi placeholder.
- `docker-compose.yml` memuat `postgres/postgres`, tetapi hanya untuk database lokal dan tidak dipakai di production.

### 5. Proteksi endpoint `/books` (`backend/src/books/books.controller.ts`)

Sebelum: `BooksController` tanpa guard, sehingga setelah deploy siapa pun yang mengetahui URL backend dapat membaca, mengubah, dan menghapus buku tanpa login.

Sesudah:
```ts
@Controller('books')
@UseGuards(JwtAuthGuard)
export class BooksController { ... }
```
Semua endpoint `/books` kini mengembalikan 401 tanpa token yang valid. Frontend tidak terpengaruh karena `request()` selalu menyertakan `Authorization: Bearer`, dan respons 401 otomatis mengembalikan pengguna ke halaman login. Catatan: tabel `books` belum punya `userId`, jadi semua akun yang login berbagi koleksi yang sama (pemisahan data per pengguna memerlukan perubahan schema dan di luar lingkup tugas ini).

### Risiko bila tertinggal di repositori publik

- API key Groq: bot pemindai GitHub menemukan key dalam hitungan menit; kuota habis atau dipakai pihak lain, dan key harus dicabut.
- `JWT_SECRET`: token admin/pengguna dapat dipalsukan tanpa perlu login.
- `DATABASE_URL`: berisi user, password, dan host database; data dapat dibaca, diubah, atau dihapus.
- Riwayat git menyimpan nilai lama walau file sudah dihapus, jadi secret yang pernah ter-commit harus dianggap bocor dan diganti.

## Database production dan migrasi

- Basis data: Render Postgres (terkelola), terhubung lewat koneksi internal Singapore yang sama dengan backend.
- Lokal: `prisma migrate dev` membuat file migrasi baru dari perubahan `schema.prisma`, memakai shadow database, bersifat interaktif, dan dapat meminta reset bila terdeteksi drift.
- Production: `prisma migrate deploy` (dijalankan di `npm run start:render` sebelum server menyala) hanya menerapkan file migrasi yang sudah ada di `prisma/migrations/`. Tidak membuat migrasi, tidak memakai shadow database, tidak interaktif, dan tidak pernah mereset data.
- Seed (`prisma db seed`) tidak dijalankan otomatis di production karena berisi data contoh.
- Catatan: Render Postgres paket free kedaluwarsa 30 hari setelah dibuat dan tanpa backup.

## CORS: konfigurasi yang membuatnya berhasil

1. `CORS_ORIGIN` di backend berisi URL frontend yang persis sama (skema + host, tanpa slash akhir), mis. `https://arsipindex-web.onrender.com`.
2. `enableCors` mengizinkan header `Authorization` dan `Content-Type` serta metode `PATCH`/`DELETE`, yang memicu preflight `OPTIONS` karena frontend mengirim JWT dan JSON.
3. `maxAge: 600` membuat browser menyimpan hasil preflight 10 menit.
4. `VITE_API_URL` di frontend menunjuk ke URL backend `https`, sehingga tidak ada mixed content.

Bukti yang diambil: tab Network > request `OPTIONS` dan `GET /books`, tampilkan response header `access-control-allow-origin`, `access-control-allow-methods`, `access-control-allow-headers`.
