# Deployment Arsipindex (Tugas 14)

Platform: Vercel (`arsipindex-api` untuk backend dan project terpisah untuk frontend) serta Neon (PostgreSQL terkelola).

## Arsitektur Production

```text
Browser -> https://arsipindex.vercel.app       (Vercel project 1, root: frontend)
        -> https://arsipindex-api.vercel.app   (Vercel project 2, root: backend)
                -> Neon Postgres (DATABASE_URL pooled, DIRECT_URL untuk migrasi)
                -> Groq API (GROQ_API_KEY hanya di backend)
```

## Environment Variables

### Backend (`backend/.env` & Vercel `arsipindex-api`)

| Variabel | Nilai / Format | Catatan |
|---|---|---|
| `DATABASE_URL` | URL Neon pooled (mengandung `-pooler`) + `?sslmode=require&pgbouncer=true&connect_timeout=15` | Dipakai runtime Prisma Client |
| `DIRECT_URL` | URL Neon direct (tanpa `-pooler`) + `?sslmode=require` | Dipakai `prisma migrate deploy` |
| `JWT_SECRET` | String acak minimal 32 karakter | Wajib kuat di production (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
| `JWT_EXPIRES_IN` | `1d` | Opsional |
| `CORS_ORIGIN` | `https://arsipindex.vercel.app` | Tanpa trailing slash; pisahkan koma jika lebih dari satu |
| `GROQ_API_KEY` | API key dari `console.groq.com/keys` | Rahasia, hanya di backend |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | Opsional |
| `NODE_ENV` | `production` | Mengaktifkan validasi ketat env di `auth.constants.ts` & `env.validation.ts` |
| `PORT` | `3001` | Lokal; di Vercel diatur otomatis |

### Frontend (`frontend/.env` & Vercel)

| Variabel | Nilai / Format | Catatan |
|---|---|---|
| `VITE_API_URL` | `https://arsipindex-api.vercel.app` | Tanpa trailing slash; wajib build ulang / redeploy setiap nilai diubah |

## Migrasi & Health Check

- Lokal: `npx prisma@6.19.0 migrate dev`
- Production (Neon): `npx prisma@6.19.0 migrate deploy` (jalankan menggunakan `DIRECT_URL`)
- Health check server: `GET /health` -> `{"status":"ok"}`
- Health check database: `GET /health/db` -> `{"status":"ok","database":"up"}`

## Versi Paket yang Dikunci

- `prisma` & `@prisma/client`: `6.19.0`
- `@nestjs/config`: `4.0.2`
- `@nestjs/passport` & `@nestjs/jwt`: `11.x`

Jangan upgrade paket di atas ke v12 (ESM) agar tidak memicu `ERR_REQUIRE_ESM` di Vercel serverless (CommonJS).

## Catatan

- Setiap mengubah Environment Variables di Vercel, lakukan **Redeploy** manual agar nilai baru aktif.
- `AiRateLimitGuard` menyimpan hitungan per proses (in-memory); pada environment serverless multi-instance, pertimbangkan Redis/database untuk pembatasan laju ketat.
