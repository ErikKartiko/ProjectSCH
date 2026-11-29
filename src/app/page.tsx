import Link from "next/link";
import { db } from "@/db";
import { confirmedSchedules, assessmentSessions, courses, projectGroups, users, faculties, studyPrograms } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { fmtDateTime } from "@/lib/auth";
import { Card, Badge } from "@/components/ui";

export const dynamic = "force-dynamic";
export default async function Home() {
  let upcoming: any[] = [];
  try {
    upcoming = await db.select({ s: confirmedSchedules, g: projectGroups, sess: assessmentSessions, c: courses, u: users, f: faculties, sp: studyPrograms })
      .from(confirmedSchedules).innerJoin(projectGroups, eq(confirmedSchedules.groupId, projectGroups.id))
      .innerJoin(assessmentSessions, eq(confirmedSchedules.sessionId, assessmentSessions.id))
      .innerJoin(courses, eq(assessmentSessions.courseId, courses.id))
      .innerJoin(users, eq(confirmedSchedules.lecturerId, users.id))
      .leftJoin(studyPrograms, eq(courses.studyProgramId, studyPrograms.id))
      .leftJoin(faculties, eq(studyPrograms.facultyId, faculties.id))
      .where(eq(confirmedSchedules.status, "confirmed")).orderBy(desc(confirmedSchedules.startAt)).limit(6);
  } catch {}
  return (
    <main className="min-h-screen">
      <header className="bg-[#0f2a5c] text-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <span className="font-extrabold text-lg">Project Scheduler</span>
          <nav className="flex gap-2 text-sm"><Link href="/calendar" className="rounded-lg px-3 py-2 hover:bg-white/10">Kalender Publik</Link><Link href="/tracking" className="rounded-lg px-3 py-2 hover:bg-white/10">Lacak Pengajuan</Link><Link href="/login" className="rounded-lg bg-white text-[#0f2a5c] px-4 py-2 font-bold">Login Dosen</Link></nav>
        </div>
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24">
          <p className="text-blue-300 font-semibold text-sm uppercase tracking-widest">Sistem Informasi Akademik</p>
          <h1 className="mt-3 text-4xl md:text-6xl font-extrabold leading-tight max-w-3xl">Penjadwalan Ujian & Presentasi Project Mahasiswa</h1>
          <p className="mt-4 text-blue-100 max-w-2xl">Dosen membuat sesi ujian, mahasiswa mengajukan jadwal tanpa akun melalui tautan aman, dosen menyetujui dengan deteksi benturan otomatis, dan jadwal terkonfirmasi terbit di kalender publik.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/calendar" className="rounded-xl bg-white text-[#0f2a5c] px-6 py-3 font-bold">Lihat Kalender Publik</Link><Link href="/tracking" className="rounded-xl border border-white/40 px-6 py-3 font-bold">Lacak Pengajuan Saya</Link></div>
        </div>
      </header>
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-4">
          {[{t:"1. Dosen Membuat Sesi",d:"Tentukan periode pengajuan, periode ujian, durasi, buffer, lokasi, dan bagikan tautan pengajuan."},{t:"2. Mahasiswa Mengajukan",d:"Isi identitas kelompok & hingga 3 alternatif waktu tanpa perlu akun. Dapatkan kode referensi & token pelacakan."},{t:"3. Dosen Menyetujui",d:"Sistem memeriksa benturan jadwal + agenda sibuk + buffer secara otomatis sebelum persetujuan."}].map(x=>(
            <Card key={x.t} className="p-6"><h3 className="font-bold text-[#0f2a5c]">{x.t}</h3><p className="text-sm text-slate-600 mt-2">{x.d}</p></Card>
          ))}
        </div>
        <h2 className="mt-12 text-2xl font-extrabold text-[#0f2a5c]">Jadwal Ujian Terkonfirmasi Terbaru</h2>
        <div className="mt-4 grid md:grid-cols-2 gap-4">
          {upcoming.length===0 && <Card className="p-6 text-slate-500 text-sm">Belum ada jadwal terkonfirmasi. Jadwal akan muncul di sini setelah dosen menyetujui pengajuan.</Card>}
          {upcoming.map((r:any)=>(
            <Link key={r.s.id} href={`/calendar/${r.s.id}`}><Card className="p-5 hover:shadow-md transition">
              <div className="flex justify-between"><Badge color="green">{r.s.status}</Badge><span className="text-xs text-slate-500">{fmtDateTime(r.s.startAt)}</span></div>
              <p className="font-bold mt-2">{r.g.name} — {r.g.title}</p>
              <p className="text-sm text-slate-600">{r.c.name} • {r.u.name}</p>
              <p className="text-xs text-slate-500 mt-1">{r.f?.name || ""} {r.sp ? `• ${r.sp.name}` : ""} • {r.sess.location || "—"}</p>
            </Card></Link>
          ))}
        </div>
      </section>
      <footer className="border-t py-8 text-center text-xs text-slate-500">Project Scheduler • Zona waktu Asia/Jakarta (WIB) • Data pribadi mahasiswa tidak ditampilkan di kalender publik</footer>
    </main>
  );
}
