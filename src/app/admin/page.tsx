import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { faculties, studyPrograms, users, courses, assessmentSessions, projectGroups, confirmedSchedules, scheduleRequests, emailLogs, activityLogs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { StatCard, Card } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Page() {
  const user = await getCurrentUser(); if (!user) redirect("/login");
  const [f, sp, u, c, s, g, conf, reqs, emails, acts] = await Promise.all([
    db.select().from(faculties), db.select().from(studyPrograms), db.select().from(users), db.select().from(courses),
    db.select().from(assessmentSessions), db.select().from(projectGroups), db.select().from(confirmedSchedules),
    db.select().from(scheduleRequests), db.select().from(emailLogs).orderBy(desc(emailLogs.createdAt)).limit(10), db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)).limit(10),
  ]);
  const pending = reqs.filter(r=>r.status==="pending").length; const done = conf.filter(r=>r.status==="completed").length;
  // per faculty stats
  const perFaculty = f.map(fac=>{ const sps = sp.filter(x=>x.facultyId===fac.id); const cs = c.filter(x=>sps.some(s=>s.id===x.studyProgramId)); return { name: fac.name, courses: cs.length, sessions: s.filter(x=>cs.some(cc=>cc.id===x.courseId)).length }; });
  return <div><h1 className="text-2xl font-extrabold text-[#0f2a5c]">Dashboard Administrator</h1><p className="text-sm text-slate-500">Statistik lintas institusi</p>
  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
    <StatCard label="Fakultas" value={f.length} /><StatCard label="Program Studi" value={sp.length} /><StatCard label="Dosen" value={u.filter(x=>x.role==="lecturer").length} /><StatCard label="Mata Kuliah" value={c.length} />
    <StatCard label="Sesi Ujian" value={s.length} /><StatCard label="Kelompok" value={g.length} /><StatCard label="Jadwal Terkonfirmasi" value={conf.length} /><StatCard label="Pending" value={pending} /><StatCard label="Selesai" value={done} />
  </div>
  <div className="grid lg:grid-cols-2 gap-4 mt-6">
    <Card className="p-5"><h2 className="font-bold">Statistik per Fakultas</h2>{perFaculty.map(x=><div key={x.name} className="flex justify-between border-t py-2 text-sm"><span>{x.name}</span><span>{x.courses} MK • {x.sessions} sesi</span></div>)}</Card>
    <Card className="p-5"><h2 className="font-bold">Email Terbaru</h2>{emails.map((e:any)=><p key={e.id} className="border-t py-2 text-sm">{e.recipient} — {e.subject} <span className="text-xs">({e.status})</span></p>)}{emails.length===0&&<p className="text-sm text-slate-500 mt-2">Belum ada email.</p>}</Card>
    <Card className="p-5"><h2 className="font-bold">Aktivitas Pengguna</h2>{acts.map((a:any)=><p key={a.id} className="border-t py-2 text-sm">{a.action} — {a.details||""}</p>)}{acts.length===0&&<p className="text-sm text-slate-500 mt-2">Belum ada aktivitas.</p>}</Card>
    <Card className="p-5"><h2 className="font-bold">Ringkasan Status Pengajuan</h2>{["pending","approved","rejected","revision_requested","cancelled"].map(st=><div key={st} className="flex justify-between border-t py-2 text-sm"><span className="capitalize">{st}</span><b>{reqs.filter(r=>r.status===st).length}</b></div>)}</Card>
  </div></div>;
}
