import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { scheduleRequests, projectGroups, groupMembers, scheduleOptions, confirmedSchedules, assessmentSessions, courses, scheduleChangeRequests } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { resolveDuration } from "@/lib/conflict";
export async function GET(req: NextRequest) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id")!;
  const r = (await db.select().from(scheduleRequests).where(eq(scheduleRequests.id, id)))[0];
  if (!r) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  const group = (await db.select().from(projectGroups).where(eq(projectGroups.id, r.groupId)))[0];
  const sess = (await db.select().from(assessmentSessions).where(eq(assessmentSessions.id, r.sessionId)))[0];
  if (sess.lecturerId !== user.id && user.role !== "admin") return NextResponse.json({ error: "Bukan milik Anda" }, { status: 403 });
  const course = (await db.select().from(courses).where(eq(courses.id, sess.courseId)))[0];
  const members = await db.select().from(groupMembers).where(eq(groupMembers.groupId, r.groupId));
  const options = await db.select().from(scheduleOptions).where(eq(scheduleOptions.requestId, r.id));
  const confirmed = await db.select().from(confirmedSchedules).where(eq(confirmedSchedules.requestId, r.id));
  const changes = await db.select().from(scheduleChangeRequests).where(eq(scheduleChangeRequests.requestId, r.id));
  return NextResponse.json({ request: r, group, session: sess, course, members, options, confirmed, changes, duration: resolveDuration(group.customDuration, sess.defaultDuration, course?.defaultDuration), buffer: sess.bufferMinutes ?? course?.bufferMinutes ?? 5 });
}
