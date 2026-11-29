import { Card } from "@/components/ui";
export default function Page(){
  return <div><h1 className="text-2xl font-extrabold text-[#0f2a5c]">Pengaturan Sistem</h1>
  <Card className="p-6 mt-5 text-sm space-y-3">
    <p><b>Zona waktu aplikasi:</b> Asia/Jakarta (WIB) — semua tampilan tanggal menggunakan format DD MMMM YYYY, 24 jam.</p>
    <p><b>Email (Resend):</b> {process.env.RESEND_API_KEY ? "API key terkonfigurasi — email akan dikirim via Resend." : "RESEND_API_KEY belum diisi — email dicatat sebagai 'simulated' di log (tidak dikirim). Isi RESEND_API_KEY & EMAIL_FROM di environment Vercel untuk mengaktifkan."}</p>
    <p><b>Database:</b> PostgreSQL via Drizzle ORM. DATABASE_URL dikonfigurasi di environment.</p>
    <p><b>APP URL:</b> {process.env.NEXT_PUBLIC_APP_URL || "(belum diisi — isi NEXT_PUBLIC_APP_URL dengan domain deployment)"}</p>
    <p><b>Keamanan:</b> Password di-hash bcrypt, session cookie httpOnly, token pelacakan disimpan sebagai hash SHA-256, RBAC admin/dosen, validasi benturan di backend dengan buffer.</p>
    <p><b>Deployment:</b> Push ke GitHub → import ke Vercel → isi environment variables → build. Lihat README.md.</p>
  </Card></div>;
}
