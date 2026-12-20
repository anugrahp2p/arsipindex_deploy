# Arsipindex — Backend

REST API **NestJS + PostgreSQL + Prisma ORM**.

## Menjalankan

```bash
npm install
cp .env.example .env            # sesuaikan DATABASE_URL
docker compose up -d            # opsional: PostgreSQL via Docker
npx prisma migrate dev          # membuat tabel `books`
npx prisma db seed              # opsional: 3 buku contoh
# isi GROQ_API_KEY di .env untuk mengaktifkan fitur AI
npm run start:dev               # http://localhost:3001
```

> Jika memakai PostgreSQL sendiri (bukan Docker), buat database `arsipindex` lalu ubah `DATABASE_URL` di `.env`.

## Endpoint

| Method | Rute | Keterangan | Status |
|---|---|---|---|
| GET | `/books` | **(JWT)** Daftar buku. Query opsional: `status`, `category`, `search` (Prisma `where`) | 200 / 401 |
| GET | `/books/stats` | **(JWT)** Statistik `{ total, selesai, sedang, rencana }` (Prisma `count`) | 200 / 401 |
| GET | `/books/:id` | **(JWT)** Satu buku | 200 / 404 / 401 |
| POST | `/books` | **(JWT)** Tambah buku | 201 / 400 / 401 |
| PATCH | `/books/:id` | **(JWT)** Ubah sebagian field | 200 / 400 / 404 / 401 |
| DELETE | `/books/:id` | **(JWT)** Hapus buku | 204 / 404 / 401 |
| POST | `/ai/book-draft` | **(JWT)** Teks bebas -> draf data buku `{ draft, unresolved, model }`. Tidak menyimpan apa pun | 200 / 400 / 401 / 429 / 502 / 503 / 504 |

Contoh request ada di `api.http` (ekstensi VS Code *REST Client*).

## Struktur

```
prisma/schema.prisma      model Book + enum ReadingStatus
prisma/migrations/        migrasi awal (wajib di-commit)
prisma/seed.ts            data awal
src/prisma/               PrismaService (@Global module)
src/books/                controller, service (Prisma Client), DTO
src/common/filters/       exception filter global
src/ai/                   endpoint AI: controller, service (Groq), DTO, normalizer, rate-limit guard
src/main.ts               CORS, ValidationPipe, filter
```

## Fitur AI: `POST /ai/book-draft`

Body: `{ "text": "Lagi baca Sapiens karya Yuval Noah Harari, terbit 2011, 443 halaman" }` (5-1000 karakter).

| Status | Arti |
|---|---|
| 200 | `{ draft: {title, author, category, year, pages, status}, unresolved: [...], model }` (selalu sudah dinormalisasi) |
| 400 | Validasi DTO gagal |
| 401 | Token JWT tidak ada/tidak valid |
| 429 | Lebih dari 10 permintaan AI/menit/pengguna, atau kuota provider habis |
| 502 | Provider AI tidak terjangkau / API key ditolak provider (sengaja BUKAN 401) |
| 503 | `GROQ_API_KEY` belum diisi |
| 504 | Provider AI tidak merespons dalam `AI_TIMEOUT_MS` |

Variabel `.env`: `GROQ_API_KEY`, `GROQ_MODEL` (default `llama-3.3-70b-versatile`), `GROQ_BASE_URL`, `AI_TIMEOUT_MS`.
`npm run ai:check` menjalankan pengecekan `normalizeBookDraft()` tanpa jaringan.
