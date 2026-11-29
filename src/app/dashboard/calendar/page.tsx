import { redirect } from "next/navigation";
import { getCurrentUser, fmtDateTime } from "@/lib/auth";
import { db } from "@/db";
import { confirmedSchedules, projectGroups, assessmentSessions, courses, lecturerAvailability } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function Page() {
  const user = await getCurrentUser(); if (!user) redirect("/login");
  const sched = await db.select({ s: confirmedSchedules, g: projectGroups, sess: assessmentSessions, c: courses }).from(confirmedSchedules).innerJoin(projectGroups, eq(confirmedSchedules.groupId, projectGroups.id)).innerJoin(assessmentSessions, eq(confirmedSchedules.sessionId, assessmentSessions.id)).innerJoin(courses, eq(assessmentSessions.courseId, courses.id)).where(eq(confirmedSchedules.lecturerId, user.id)).orderBy(desc(confirmedSchedules.startAt));
  const busy = await db.select().from(lecturerAvailability).where(eq(lecturerAvailability.lecturerId, user.id)).orderBy(desc(lecturerAvailability.startAt));
  const byMonth: Record<string, any[]> = {}; sched.forEach((r:any)=>{ const k=new Date(r.s.startAt).toLocaleDateString("id-ID",{month:"long",year:"numeric"}); (byMonth[k]=byMonth[k]||[]).push(r); });
  return <div><h1 className="text-2xl font-extrabold text-[#0f2a5c]">Kalender Ujian Saya</h1><p className="text-xs text-slate-500 mt-1">Biru = ujian terkonfirmasi • Merah = agenda sibuk • Abu-abu = agenda lain</p>
  {Object.entries(byMonth).map(([m,items])=><div key={m} className="mt-6"><h2 className="font-bold">{m}</h2><div className="grid md:grid-cols-2 gap-3 mt-3">{items.map((r:any)=><Link key={r.s.id} href={`/dashboard/requests/${r.s.requestId}`}><div className="rounded-xl border-l-4 border-blue-600 bg-white p-4 shadow-sm"><p className="font-bold text-sm">{fmtDateTime(r.s.startAt)}</p><p className="text-sm">{r.g.name} — {r.g.title}</p><p className="text-xs text-slate-500">{r.c.name} • {r.sess.location||""} • {r.s.status}</p></div></Link>)}</div></div>)}
  {sched.length===0&&<p className="mt-6 text-slate-500">Belum ada jadwal.</p>}
  <h2 className="font-bold mt-8">Agenda Sibuk</h2><div className="grid md:grid-cols-2 gap-3 mt-3">{busy.map((b:any)=><div key={b.id} className="rounded-xl border-l-4 border-red-500 bg-white p-4"><p className="font-bold text-sm">{b.title}</p><p className="text-xs">{fmtDateTime(b.startAt)} s.d. {fmtDateTime(b.endAt)}</p></div>)}</div></div>;
}
