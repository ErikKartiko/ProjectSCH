import Link from "next/link";
import { db } from "@/db";
import { confirmedSchedules, assessmentSessions, courses, projectGroups, users, faculties, studyPrograms } from "@/db/schema";
import { eq, desc, and, ilike, gte, lte } from "drizzle-orm";
import { fmtDateTime, fmtDate } from "@/lib/auth";
import { Card, Badge, inputCls, btnPrimary } from "@/components/ui";

export const dynamic = "force-dynamic";
export default async function CalendarPage({ searchParams }: { searchParams: Promise<any> }) {
  const q = await searchParams;
  const conditions: any[] = [eq(confirmedSchedules.status, "confirmed")];
  // filters applied in memory for simplicity after fetch with search
  let rows: any[] = [];
  try {
    rows = await db.select({ s: confirmedSchedules, g: projectGroups, sess: assessmentSessions, c: courses, u: users, f: faculties, sp: studyPrograms })
      .from(confirmedSchedules).innerJoin(projectGroups, eq(confirmedSchedules.groupId, projectGroups.id))
      .innerJoin(assessmentSessions, eq(confirmedSchedules.sessionId, assessmentSessions.id))
      .innerJoin(courses, eq(assessmentSessions.courseId, courses.id))
      .innerJoin(users, eq(confirmedSchedules.lecturerId, users.id))
      .leftJoin(studyPrograms, eq(courses.studyProgramId, studyPrograms.id))
      .leftJoin(faculties, eq(studyPrograms.facultyId, faculties.id))
      .where(eq(confirmedSchedules.status, "confirmed")).orderBy(desc(confirmedSchedules.startAt));
  } catch {}
  const facs: any[] = [...new Map(rows.map((r:any)=>[r.f?.id, r.f?.name]).filter(Boolean) as any).entries()];
  const sps: any[] = [...new Map(rows.map((r:any)=>[r.sp?.id, r.sp?.name]).filter(Boolean) as any).entries()];
  const lects: any[] = [...new Map(rows.map((r:any)=>[r.u.id, r.u.name]) as any).entries()];
  const coursesList: any[] = [...new Map(rows.map((r:any)=>[r.c.id, r.c.name]) as any).entries()];
  let filtered = rows;
  if (q.faculty) filtered = filtered.filter((r:any)=>r.f?.id===q.faculty);
  if (q.prodi) filtered = filtered.filter((r:any)=>r.sp?.id===q.prodi);
  if (q.dosen) filtered = filtered.filter((r:any)=>r.u.id===q.dosen);
  if (q.mk) filtered = filtered.filter((r:any)=>r.c.id===q.mk);
  if (q.search) { const s=q.search.toLowerCase(); filtered=filtered.filter((r:any)=>(r.g.title+" "+r.g.name+" "+r.c.name).toLowerCase().includes(s)); }
  if (q.date) filtered = filtered.filter((r:any)=>fmtDate(r.s.startAt).includes(q.date) || new Date(r.s.startAt).toISOString().slice(0,10)===q.date);
  const view = q.view || "list";
  // month grouping
  const byMonth: Record<string, any[]> = {};
  filtered.forEach((r:any)=>{ const k = new Date(r.s.startAt).toLocaleDateString("id-ID",{month:"long",year:"numeric"}); (byMonth[k]=byMonth[k]||[]).push(r); });

  return (
    <main className="min-h-screen max-w-7xl mx-auto px-4 py-8">
      <Link href="/" className="text-sm text-blue-700 font-semibold">← Beranda</Link>
      <h1 className="text-3xl font-extrabold text-[#0f2a5c] mt-2">Kalender Publik Ujian Project</h1>
      <p className="text-sm text-slate-500 mt-1">Hanya jadwal terkonfirmasi. Data pribadi mahasiswa tidak ditampilkan.</p>
      <form className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        <input name="search" defaultValue={q.search||""} placeholder="Cari judul / kelompok..." className={inputCls} />
        <select name="faculty" defaultValue={q.faculty||""} className={inputCls}><option value="">Semua Fakultas</option>{facs.map(([id,name]:any)=><option key={id} value={id}>{name}</option>)}</select>
        <select name="prodi" defaultValue={q.prodi||""} className={inputCls}><option value="">Semua Prodi</option>{sps.map(([id,name]:any)=><option key={id} value={id}>{name}</option>)}</select>
        <select name="dosen" defaultValue={q.dosen||""} className={inputCls}><option value="">Semua Dosen</option>{lects.map(([id,name]:any)=><option key={id} value={id}>{name}</option>)}</select>
        <select name="mk" defaultValue={q.mk||""} className={inputCls}><option value="">Semua Mata Kuliah</option>{coursesList.map(([id,name]:any)=><option key={id} value={id}>{name}</option>)}</select>
        <input name="date" type="date" defaultValue={q.date||""} className={inputCls} />
        <select name="view" defaultValue={view} className={inputCls}><option value="list">Tampilan Daftar</option><option value="month">Tampilan Bulanan</option></select>
        <button className={btnPrimary}>Terapkan Filter</button>
      </form>
      <p className="mt-3 text-sm text-slate-500">{filtered.length} jadwal ditemukan</p>
      {view==="month" ? (
        <div className="mt-6 space-y-8">{Object.entries(byMonth).map(([month,items])=>(
          <div key={month}><h2 className="font-bold text-lg text-[#0f2a5c]">{month}</h2><div className="grid md:grid-cols-2 gap-3 mt-3">{items.map((r:any)=><Link key={r.s.id} href={`/calendar/${r.s.id}`}><Card className="p-4"><p className="font-bold">{fmtDateTime(r.s.startAt)}</p><p className="text-sm">{r.g.name} — {r.g.title}</p><p className="text-xs text-slate-500">{r.c.name} • {r.u.name}</p></Card></Link>)}</div></div>
        ))}{filtered.length===0 && <Card className="p-8 text-center text-slate-500">Tidak ada jadwal pada filter ini.</Card>}</div>
      ) : (
        <div className="mt-6 overflow-x-auto"><table className="w-full text-sm bg-white rounded-xl border"><thead className="bg-slate-50 text-left"><tr><th className="p-3">Tanggal & Waktu</th><th className="p-3">Kelompok / Judul</th><th className="p-3">Mata Kuliah</th><th className="p-3">Dosen</th><th className="p-3">Fakultas / Prodi</th><th className="p-3">Lokasi</th><th className="p-3">Status</th></tr></thead>
        <tbody>{filtered.map((r:any)=><tr key={r.s.id} className="border-t hover:bg-slate-50"><td className="p-3">{fmtDateTime(r.s.startAt)}<br/><span className="text-xs text-slate-500">s.d. {fmtDateTime(r.s.endAt)}</span></td><td className="p-3"><Link className="font-semibold text-blue-700" href={`/calendar/${r.s.id}`}>{r.g.name}</Link><br/>{r.g.title}</td><td className="p-3">{r.c.name}</td><td className="p-3">{r.u.name}</td><td className="p-3">{r.f?.name||"-"}<br/>{r.sp?.name||"-"}</td><td className="p-3">{r.sess.location||"-"}</td><td className="p-3"><Badge color="green">{r.s.status}</Badge></td></tr>)}</tbody></table>{filtered.length===0 && <p className="p-8 text-center text-slate-500">Tidak ada jadwal terkonfirmasi.</p>}</div>
      )}
    </main>
  );
}
