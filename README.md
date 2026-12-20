# Arsipindex

Sistem manajemen literatur dan pelacak bacaan digital berbasis **React + Vite** (`frontend/`, port `5173`) dan **NestJS + Prisma ORM + PostgreSQL** (`backend/`, port `3001`). Penyimpanan data menggunakan basis data PostgreSQL sehingga data buku tersimpan permanen.

## Menjalankan Proyek

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Isi `GROQ_API_KEY` di `backend/.env` (key gratis dari <https://console.groq.com/keys>) agar fitur AI aktif; tanpa key, aplikasi tetap berjalan dan fitur AI menampilkan pesan yang jelas.

Akses aplikasi di `http://localhost:5173` dan REST API di `http://localhost:3001/books`.

## Fitur & Endpoint Utama

- CRUD buku (`GET /books`, `GET /books/:id`, `POST /books`, `PATCH /books/:id`, `DELETE /books/:id`)
- Filter dan pencarian (`?status=&category=&search=`)
- Statistik koleksi (`GET /books/stats`)
- **Isi form dengan AI (Tugas 13)**: `POST /ai/book-draft` mengubah teks bebas menjadi *draf* data buku. Draf hanya mengisi form; data tersimpan hanya setelah pengguna menekan **Simpan**.

## Fitur AI (Tugas 13)

Alur: `Frontend -> POST /ai/book-draft (JWT) -> Backend (guard, validasi DTO) -> Groq API -> normalizeBookDraft() -> draf di form -> pengguna menekan Simpan -> POST /books`.

- API key hanya ada di `backend/.env` (`GROQ_API_KEY`), dibaca di `backend/src/ai/ai.service.ts`; tidak pernah masuk kode frontend.
- Pengecekan normalisasi tanpa jaringan: `cd backend && npm run ai:check`.
- Laporan lengkap (arsitektur, OWASP LLM, pengujian) ada di berkas PDF laporan.

## Deployment

Panduan deploy ke Render (backend, frontend, PostgreSQL), audit konfigurasi, dan catatan migrasi ada di [DEPLOY.md](DEPLOY.md). Blueprint infrastruktur ada di `render.yaml`.
