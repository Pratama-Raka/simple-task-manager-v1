# Kerjain

Aplikasi task sederhana: backend NestJS + Prisma 7 + PostgreSQL (`be`) dan frontend React (`fe`).

## Backend

```
cd be
npm install
cp .env.example .env
```

Isi `.env`:

- `DATABASE_URL` dan `DIRECT_URL`: koneksi PostgreSQL. Lokal keduanya boleh sama,
  mis. `postgresql://USER:PASSWORD@localhost:5432/webpro`. Di Neon, `DATABASE_URL`
  memakai host `-pooler`, `DIRECT_URL` memakai host biasa.
- `JWT_SECRET`: string acak panjang, buat dengan
  `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`
- `CORS_ORIGIN`: alamat frontend (boleh lebih dari satu, dipisah koma)
- `AI_API_KEY`, `AI_API_URL`, `AI_MODEL`: untuk fitur saran prioritas

Buat tabel lalu jalankan (port 3001):

```
npx prisma migrate dev
npm run start:dev
```

`npm install` otomatis menjalankan `prisma generate` (client ke `src/generated/`, tidak di-commit).

### Produksi (Render)

- Build command: `npm install && npm run build && npm run migrate:deploy`
- Start command: `npm run start:prod`
- Environment: `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `AI_*`

Cek tugas soal 3 dan 5: `npm run check`

## Frontend

```
cd fe
npm install
cp .env.example .env
npm run dev
```

Buka http://localhost:5173

Saat deploy ke Vercel, set `VITE_API_URL` ke alamat backend (https) di dashboard, lalu redeploy.
`vercel.json` mengarahkan semua path ke `index.html` agar refresh halaman tidak 404.
