# Project Scheduler — Sistem Penjadwalan Ujian & Presentasi Project Mahasiswa

Aplikasi full-stack Next.js (App Router) + PostgreSQL (Drizzle ORM) untuk mengelola pengajuan, persetujuan, penjadwalan, dan publikasi jadwal ujian/presentasi project mahasiswa.

> Catatan arsitektur: spec awal menyebut Prisma + Supabase + Resend. Implementasi ini menggunakan **Drizzle ORM + PostgreSQL** (kompatibel dengan Supabase Postgres / Neon / Vercel Postgres) dan **Resend via API opsional** (jika `RESEND_API_KEY` kosong, email dicatat sebagai `simulated` di `email_logs`). Auth menggunakan session cookie httpOnly + bcrypt (pengganti Supabase Auth agar dapat berjalan mandiri di Vercel tanpa service role key di frontend). Kalender menggunakan komponen kustom ringan (bulanan/daftar) dengan fungsi setara FullCalendar untuk menjaga bundle & build serverless.

## Fitur Utama
- **Publik**: `/` beranda, `/calendar` kalender publik (filter fakultas/prodi/MK/dosen/tanggal/pencarian, tampilan daftar & bulanan), `/calendar/[id]` detail, `/submit/[token]` pengajuan tanpa akun, `/tracking` pelacakan dengan kode referensi + token rahasia (kode saja tidak cukup).
- **Dosen**: login, dashboard statistik, kelola MK, CRUD sesi ujian (periode pengajuan/ujian, durasi, buffer, maks kelompok, lokasi, link meeting, status draft/open/closed/completed), generate tautan pengajuan token acak, agenda sibuk, persetujuan (approve/reject/revision/offer waktu baru/tandai selesai, setujui reschedule & pembatalan), kalender pribadi, laporan + export CSV.
- **Admin**: dashboard lintas institusi, CRUD fakultas, prodi, dosen, MK, tahun akademik, monitoring email & aktivitas, pengaturan sistem.
- **Validasi benturan (backend)**: interval `[start, end+buffer)` vs jadwal terkonfirmasi dosen yang sama + agenda sibuk. Persetujuan ditolak (409) dengan pesan konflik jika bentrok. Durasi diwarisi: kelompok → sesi → MK.
- **Email**: template HTML profesional, log status (sent/simulated/failed) + retry-safe (satu log per percobaan), dikirim via Resend jika key tersedia.

## Akun Demo (seed)
- Admin: `admin@demo.ac.id` / `Admin123!`
- Dosen A: `dosen.a@demo.ac.id` / `Dosen123!`
- Dosen B: `dosen.b@demo.ac.id` / `Dosen123!`
> Wajib ganti password sebelum production.

## Instalasi Lokal
```bash
npm install
cp .env.example .env   # isi DATABASE_URL
npx drizzle-kit push
npx tsx src/db/seed.ts   # atau: npm exec tsx src/db/seed.ts
npm run dev
```
Buka http://localhost:3000 — tautan pengajuan demo tercetak di console seed.

## Environment Variables
Lihat `.env.example`. Minimal: `DATABASE_URL`, `NEXT_PUBLIC_APP_URL`. Opsional: `RESEND_API_KEY`, `EMAIL_FROM`.

## Deployment GitHub → Vercel
1. Push repo ke GitHub.
2. Di Vercel: Add New Project → import repo.
3. Isi Environment Variables (DATABASE_URL dari Supabase/Neon, NEXT_PUBLIC_APP_URL = domain Vercel, RESEND_API_KEY, EMAIL_FROM).
4. Build Command: `npm run build`. Jalankan `npx drizzle-kit push` + seed sekali dari lokal/CI dengan DATABASE_URL production.
5. Branch `main` = production, branch lain = preview otomatis Vercel.

## Struktur
- `src/db/schema.ts` — skema Drizzle (faculties, study_programs, users, academic_periods, courses, course_offerings, assessment_sessions, project_groups, group_members, submission_links, schedule_requests, schedule_options, lecturer_availability, confirmed_schedules, schedule_decisions, schedule_change_requests, email_logs, activity_logs)
- `src/lib/` — auth, conflict detection, email
- `src/app/` — halaman publik, dashboard dosen, admin, API routes
