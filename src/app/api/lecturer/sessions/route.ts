import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { assessmentSessions, submissionLinks, courses } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getCurrentUser, genToken } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.select({ s: assessmentSessions, c: courses }).from(assessmentSessions).innerJoin(courses, eq(assessmentSessions.courseId, courses.id)).where(eq(assessmentSessions.lecturerId, user.id));
  return NextResponse.json(rows);
}
export async function POST(req: NextRequest) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json();
  if (!b.courseId || !b.name) return NextResponse.json({ error: "Mata kuliah & nama sesi wajib" }, { status: 400 });
  const course = (await db.select().from(courses).where(eq(courses.id, b.courseId)))[0];
  if (!course) return NextResponse.json({ error: "Mata kuliah tidak ditemukan" }, { status: 404 });
  if (user.role !== "admin" && course.lecturerId !== user.id) return NextResponse.json({ error: "Bukan mata kuliah Anda" }, { status: 403 });
  const [sess] = await db.insert(assessmentSessions).values({
    courseId: b.courseId, lecturerId: user.id, name: b.name, description: b.description,
    submissionStart: b.submissionStart ? new Date(b.submissionStart) : null, submissionEnd: b.submissionEnd ? new Date(b.submissionEnd) : null,
    examStart: b.examStart ? new Date(b.examStart) : null, examEnd: b.examEnd ? new Date(b.examEnd) : null,
    defaultDuration: b.defaultDuration ? Number(b.defaultDuration) : null, bufferMinutes: Number(b.bufferMinutes ?? 5),
    maxGroups: Number(b.maxGroups ?? 30), location: b.location, meetingLink: b.meetingLink, status: b.status || "draft",
  }).returning();
  const token = genToken();
  await db.insert(submissionLinks).values({ sessionId: sess.id, token });
  return NextResponse.json({ ok: true, session: sess, token });
}
export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json();
  const rows = await db.select().from(assessmentSessions).where(and(eq(assessmentSessions.id, b.id), eq(assessmentSessions.lecturerId, user.id)));
  if (!rows.length && user.role!=="admin") return NextResponse.json({ error: "Tidak ditemukan / bukan milik Anda" }, { status: 404 });
  const updates: any = {};
  if (b.status) updates.status = b.status;
  if (b.name) updates.name = b.name;
  if (b.location !== undefined) updates.location = b.location;
  if (b.meetingLink !== undefined) updates.meetingLink = b.meetingLink;
  if (b.defaultDuration) updates.defaultDuration = Number(b.defaultDuration);
  if (b.bufferMinutes !== undefined) updates.bufferMinutes = Number(b.bufferMinutes);
  if (b.maxGroups) updates.maxGroups = Number(b.maxGroups);
  if (b.submissionStart) updates.submissionStart = new Date(b.submissionStart);
  if (b.submissionEnd) updates.submissionEnd = new Date(b.submissionEnd);
  if (b.examStart) updates.examStart = new Date(b.examStart);
  if (b.examEnd) updates.examEnd = new Date(b.examEnd);
  if (b.description !== undefined) updates.description = b.description;
  await db.update(assessmentSessions).set(updates).where(eq(assessmentSessions.id, b.id));
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  await db.delete(assessmentSessions).where(and(eq(assessmentSessions.id, id), eq(assessmentSessions.lecturerId, user.id)));
  return NextResponse.json({ ok: true });
}
