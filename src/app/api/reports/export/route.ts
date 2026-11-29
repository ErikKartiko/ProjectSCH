import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { scheduleRequests, projectGroups, assessmentSessions, courses, confirmedSchedules, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
export async function GET(req: NextRequest) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const status = req.nextUrl.searchParams.get("status"); const mk = req.nextUrl.searchParams.get("mk");
  let rows = await db.select({ r: scheduleRequests, g: projectGroups, s: assessmentSessions, c: courses, conf: confirmedSchedules, u: users }).from(scheduleRequests)
    .innerJoin(projectGroups, eq(scheduleRequests.groupId, projectGroups.id)).innerJoin(assessmentSessions, eq(scheduleRequests.sessionId, assessmentSessions.id))
    .innerJoin(courses, eq(assessmentSessions.courseId, courses.id)).innerJoin(users, eq(assessmentSessions.lecturerId, users.id))
    .leftJoin(confirmedSchedules, eq(scheduleRequests.id, confirmedSchedules.requestId));
  if (user.role !== "admin") rows = rows.filter((x:any)=>x.s.lecturerId===user.id);
  if (status) rows = rows.filter((x:any)=>x.r.status===status);
  if (mk) rows = rows.filter((x:any)=>x.c.id===mk);
  const header = "Kelompok,Judul,Mata Kuliah,Dosen,Status,Jadwal Mulai,Jadwal Selesai,Kode Referensi\n";
  const csv = header + rows.map((x:any)=>[x.g.name, `"${(x.g.title||"").replace(/"/g,'""')}"`, x.c.name, x.u.name, x.r.status, x.conf?.startAt||"", x.conf?.endAt||"", x.r.referenceCode].join(",")).join("\n");
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=laporan-project-scheduler.csv" } });
}
