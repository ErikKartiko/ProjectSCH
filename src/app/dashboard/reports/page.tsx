import { redirect } from "next/navigation";
import { getCurrentUser, fmtDateTime } from "@/lib/auth";
import { db } from "@/db";
import { scheduleRequests, projectGroups, assessmentSessions, courses, confirmedSchedules } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<any> }) {
  const user = await getCurrentUser(); if (!user) redirect("/login");
  const q = await searchParams;
  const rows = await db.select({ r: scheduleRequests, g: projectGroups, s: assessmentSessions, c: courses, conf: confirmedSchedules }).from(scheduleRequests)
    .innerJoin(projectGroups, eq(scheduleRequests.groupId, projectGroups.id)).innerJoin(assessmentSessions, eq(scheduleRequests.sessionId, assessmentSessions.id))
    .innerJoin(courses, eq(assessmentSessions.courseId, courses.id)).leftJoin(confirmedSchedules, eq(scheduleRequests.id, confirmedSchedules.requestId))
    .where(eq(assessmentSessions.lecturerId, user.id)).orderBy(desc(scheduleRequests.createdAt));
  let filtered = rows;
  if (q.status) filtered = filtered.filter((x:any)=>x.r.status===q.status);
  if (q.mk) filtered = filtered.filter((x:any)=>x.c.id===q.mk);
  const pending = rows.filter((x:any)=>x.r.status==="pending").length; const rejected = rows.filter((x:any)=>x.r.status==="rejected").length;
  const noSchedule = rows.filter((x:any)=>!x.conf).length; const done = rows.filter((x:any)=>x.conf?.status==="completed").length;
  return <div><h1 className="text-2xl font-extrabold text-[#0f2a5c]">Laporan Mata Kuliah</h1>
  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">{[["Pending",pending],["Ditolak",rejected],["Belum Ada Jadwal",noSchedule],["Selesai",done]].map(([l,v]:any)=><div key={l} className="rounded-2xl border bg-white p-4"><p className="text-xs text-slate-500">{l}</p><p className="text-2xl font-bold">{v}</p></div>)}</div>
  <form className="flex gap-2 mt-5"><select name="status" defaultValue={q.status||""} className="rounded-lg border px-3 py-2 text-sm"><option value="">Semua Status</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="revision_requested">Revision</option></select>
  <select name="mk" defaultValue={q.mk||""} className="rounded-lg border px-3 py-2 text-sm"><option value="">Semua MK</option>{[...new Map(rows.map((x:any)=>[x.c.id,x.c.name]) as any).entries()].map(([id,name]:any)=><option key={id} value={id}>{name}</option>)}</select>
  <button className="rounded-lg bg-[#0f2a5c] text-white px-4 py-2 text-sm">Filter</button><a href={`/api/reports/export?status=${q.status||""}&mk=${q.mk||""}`} className="rounded-lg border px-4 py-2 text-sm font-semibold">Export CSV</a></form>
  <div className="rounded-2xl border bg-white mt-5 overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 text-left"><tr><th className="p-3">Kelompok</th><th className="p-3">Judul</th><th className="p-3">MK</th><th className="p-3">Status</th><th className="p-3">Jadwal</th></tr></thead><tbody>{filtered.map((x:any)=><tr key={x.r.id} className="border-t"><td className="p-3">{x.g.name}</td><td className="p-3">{x.g.title}</td><td className="p-3">{x.c.name}</td><td className="p-3">{x.r.status}</td><td className="p-3">{x.conf?fmtDateTime(x.conf.startAt):"-"}</td></tr>)}</tbody></table></div></div>;
}
