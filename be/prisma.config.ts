import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    // koneksi langsung (non-pooler) dipakai untuk migrate; aplikasi memakai DATABASE_URL
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? '',
  },
});
