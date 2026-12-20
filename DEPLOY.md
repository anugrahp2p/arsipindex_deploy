# Deployment Arsipindex (Tugas 14)

Platform: Vercel (frontend dan backend sebagai dua project terpisah) dan Neon (PostgreSQL terkelola).

## Arsitektur production

```
Browser -> https://<frontend>.vercel.app   (project Vercel 1, root: frontend, React build statis)
        -> https://<backend>.vercel.app    (project Vercel 2, root: backend, NestJS sebagai satu Vercel Function)
                -> Neon Postgres (DATABASE_URL pooled)
                -> Groq API (GROQ_API_KEY hanya ada di backend)
```

Trust boundary: browser/frontend (tidak dipercaya) | backend Vercel (menyimpan semua secret, validasi, guard) | layanan luar (Neon, Groq).

## Daftar environment variable

| Variabel | Project | Nilai | Keterangan |
|---|---|---|---|
| `DATABASE_URL` | backend | URL Neon pooled (host memuat `-pooler`) + `?sslmode=require&pgbouncer=true&connect_timeout=15` | dipakai Prisma Client saat runtime |
| `DIRECT_URL` | backend | URL Neon direct (tanpa `-pooler`) + `?sslmode=require` | dipakai Prisma Migrate |
| `JWT_SECRET` | backend | string acak minimal 32 karakter | server menolak start bila kosong/pendek |
| `JWT_EXPIRES_IN` | backend | `1d` | |
| `CORS_ORIGIN` | backend | URL frontend, tanpa slash di akhir | mis. `https://arsipindex.vercel.app` |
| `GROQ_API_KEY` | backend | key dari console.groq.com | rahasia |
| `GROQ_MODEL` | backend | `llama-3.3-70b-versatile` | opsional |
| `NODE_ENV` | backend | `production` | diisi otomatis oleh Vercel |
| `VITE_API_URL` | frontend | URL backend, tanpa slash di akhir | ditanam ke bundle saat build |

Buat `JWT_SECRET`: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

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
await app.listen(Number(process.env.PORT) || 3001);
```
Default `localhost` tidak lagi bisa lolos diam-diam di production.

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
Fallback localhost hanya berlaku saat `npm run dev`. Pada build production fallback itu dibuang (bundle hasil build tidak memuat `localhost:3001`).

### 4. Connection string database (`backend/prisma/schema.prisma`)

Sebelum: `url = env("DATABASE_URL")` dengan nilai lokal `postgres:postgres@localhost` di `.env`.

Sesudah:
```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")   // pooled, runtime
  directUrl = env("DIRECT_URL")     // direct, migrasi
}
```
Kredensial Neon hanya ada di environment variable Vercel dan di terminal lokal saat menjalankan migrasi, tidak pernah di kode.

### 5. Proteksi endpoint `/books` (`backend/src/books/books.controller.ts`)

Sebelum: `BooksController` tanpa guard, sehingga setelah deploy siapa pun yang mengetahui URL backend dapat membaca, mengubah, dan menghapus buku tanpa login.

Sesudah:
```ts
@Controller('books')
@UseGuards(JwtAuthGuard)
export class BooksController { ... }
```
Semua endpoint `/books` mengembalikan 401 tanpa token valid. Frontend tidak terpengaruh karena `request()` selalu menyertakan `Authorization: Bearer`. Catatan: tabel `books` belum punya `userId`, jadi semua akun yang login berbagi koleksi yang sama.

### 6. Nilai yang sudah aman dari awal

- `GROQ_API_KEY`, `GROQ_MODEL`, `DATABASE_URL`: dibaca dari environment, bukan dari kode.
- `.env` ada di `.gitignore`; yang masuk repositori hanya `.env.example` berisi placeholder.
- `docker-compose.yml` memuat `postgres/postgres`, hanya untuk database lokal.

### Risiko bila tertinggal di repositori publik

- API key Groq: bot pemindai GitHub menemukan key dalam hitungan menit; kuota habis atau dipakai pihak lain, dan key harus dicabut.
- `JWT_SECRET`: token pengguna dapat dipalsukan tanpa perlu login.
- `DATABASE_URL`/`DIRECT_URL`: berisi user, password, dan host database; data dapat dibaca, diubah, atau dihapus.
- Riwayat git menyimpan nilai lama walau file sudah dihapus, jadi secret yang pernah ter-commit harus dianggap bocor dan diganti.

## Database production dan migrasi

- Basis data: Neon (PostgreSQL terkelola). Neon menyediakan dua URL: pooled (lewat PgBouncer, cocok untuk serverless yang membuka banyak koneksi singkat) dan direct (koneksi langsung, dibutuhkan Prisma Migrate karena memakai advisory lock).
- Lokal: `prisma migrate dev` membuat file migrasi baru dari perubahan `schema.prisma`, memakai shadow database, bersifat interaktif, dan dapat meminta reset bila terdeteksi drift.
- Production: `prisma migrate deploy` hanya menerapkan file migrasi yang sudah ada di `prisma/migrations/`. Tidak membuat migrasi, tidak memakai shadow database, tidak interaktif, dan tidak pernah mereset data. Dijalankan sekali dari komputer lokal terhadap `DIRECT_URL` Neon karena build Vercel tidak menjalankan migrasi.
- Seed (`prisma db seed`) tidak dijalankan di production karena berisi data contoh.

## CORS: konfigurasi yang membuatnya berhasil

1. `CORS_ORIGIN` di backend berisi URL frontend yang persis sama (skema + host, tanpa slash akhir).
2. `enableCors` mengizinkan header `Authorization` dan `Content-Type` serta metode `PATCH`/`DELETE`, yang memicu preflight `OPTIONS` karena frontend mengirim JWT dan JSON.
3. `maxAge: 600` membuat browser menyimpan hasil preflight 10 menit.
4. `VITE_API_URL` menunjuk ke URL backend `https`, sehingga tidak ada mixed content.

Bukti: tab Network > request `OPTIONS` dan `GET /books`, tampilkan response header `access-control-allow-origin`, `access-control-allow-methods`, `access-control-allow-headers`.

## Batasan serverless yang perlu dicatat di laporan

- `AiRateLimitGuard` menyimpan hitungan di memori proses. Di Vercel tiap instance function punya memori sendiri, sehingga batas 10 permintaan per menit per pengguna tidak dijamin ketat. Perbaikan yang layak: simpan hitungan di Redis/Upstash atau tabel database (terkait OWASP LLM10).
- Neon menghentikan compute saat idle, jadi permintaan pertama setelah lama diam bisa lebih lambat.
