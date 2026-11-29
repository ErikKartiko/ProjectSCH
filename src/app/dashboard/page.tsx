import { redirect } from "next/navigation";
import { getCurrentUser, fmtDateTime } from "@/lib/auth";
import { db } from "@/db";
import { courses, assessmentSessions, projectGroups, scheduleRequests, confirmedSchedules, lecturerAvailability } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { StatCard, Card, statusBadge } from "@/components/ui";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const user = await getCurrentUser(); if (!user) redirect("/login"); if (user.role === "admin") redirect("/admin");
  const myCourses = await db.select().from(courses).where(eq(courses.lecturerId, user.id));
  const mySessions = await db.select().from(assessmentSessions).where(eq(assessmentSessions.lecturerId, user.id));
  const sessIds = mySessions.map(s=>s.id);
  const myGroups = sessIds.length ? await db.select().from(projectGroups).where(eq(projectGroups.sessionId, sessIds[0])) : [];
  // fetch requests via join
  const reqs = await db.select({ r: scheduleRequests, g: projectGroups, s: assessmentSessions }).from(scheduleRequests).innerJoin(projectGroups, eq(scheduleRequests.groupId, projectGroups.id)).innerJoin(assessmentSessions, eq(scheduleRequests.sessionId, assessmentSessions.id)).where(eq(assessmentSessions.lecturerId, user.id)).orderBy(desc(scheduleRequests.createdAt));
  const confirmed = await db.select().from(confirmedSchedules).where(eq(confirmedSchedules.lecturerId, user.id)).orderBy(desc(confirmedSchedules.startAt));
  const busy = await db.select().from(lecturerAvailability).where(eq(lecturerAvailability.lecturerId, user.id)).orderBy(desc(lecturerAvailability.startAt));
  const pending = reqs.filter((x:any)=>x.r.status==="pending").length;
  const approved = reqs.filter((x:any)=>x.r.status==="approved").length;
  const activeSessions = mySessions.filter(s=>s.status==="open").length;
  const upcoming = confirmed.filter(c=>c.status==="confirmed").slice(0,5);
  return <><h1 className="text-2xl font-extrabold text-[#0f2a5c]">Dashboard Dosen</h1><p className="text-sm text-slate-500">Selamat datang, {user.name}</p>
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
      <StatCard label="Mata Kuliah" value={myCourses.length} /><StatCard label="Sesi Aktif" value={activeSessions} /><StatCard label="Pengajuan Pending" value={pending} /><StatCard label="Disetujui" value={approved} /><StatCard label="Jadwal Terkonfirmasi" value={confirmed.length} /><StatCard label="Agenda Sibuk" value={busy.length} />
    </div>
    <div className="grid lg:grid-cols-2 gap-4 mt-6">
      <Card className="p-5"><h2 className="font-bold">Pengajuan Terbaru</h2>{reqs.slice(0,5).map((x:any)=><Link key={x.r.id} href={`/dashboard/requests/${x.r.id}`} className="flex justify-between border-t py-3 text-sm"><span>{x.g.name} — {x.g.title}</span>{statusBadge(x.r.status)}</Link>)}{reqs.length===0&&<p className="text-sm text-slate-500 mt-3">Belum ada pengajuan.</p>}</Card>
      <Card className="p-5"><h2 className="font-bold">Jadwal Ujian Terdekat</h2>{upcoming.map((c:any)=><p key={c.id} className="border-t py-3 text-sm">{fmtDateTime(c.startAt)} — {c.status}</p>)}{upcoming.length===0&&<p className="text-sm text-slate-500 mt-3">Belum ada jadwal terkonfirmasi.</p>}
      <h2 className="font-bold mt-5">Agenda Sibuk</h2>{busy.slice(0,3).map((b:any)=><p key={b.id} className="border-t py-2 text-sm">{b.title} • {fmtDateTime(b.startAt)}</p>)}</Card>
    </div></>;
}
