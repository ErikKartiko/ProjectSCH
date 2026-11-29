import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { scheduleRequests, projectGroups, groupMembers, scheduleOptions, confirmedSchedules, assessmentSessions, courses, scheduleChangeRequests } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const ref = req.nextUrl.searchParams.get("ref"); const token = req.nextUrl.searchParams.get("token");
  if (!ref || !token) return NextResponse.json({ error: "Kode referensi dan token pelacakan wajib diisi. Kode referensi saja tidak cukup untuk akses data sensitif." }, { status: 400 });
  const rows = await db.select().from(scheduleRequests).where(eq(scheduleRequests.referenceCode, ref));
  if (!rows.length) return NextResponse.json({ error: "Pengajuan tidak ditemukan" }, { status: 404 });
  const r = rows[0];
  if (r.trackingTokenHash !== hashToken(token)) return NextResponse.json({ error: "Token pelacakan tidak valid" }, { status: 403 });
  const group = (await db.select().from(projectGroups).where(eq(projectGroups.id, r.groupId)))[0];
  const members = await db.select().from(groupMembers).where(eq(groupMembers.groupId, r.groupId));
  const options = await db.select().from(scheduleOptions).where(eq(scheduleOptions.requestId, r.id));
  const confirmed = await db.select().from(confirmedSchedules).where(eq(confirmedSchedules.requestId, r.id));
  const sess = (await db.select().from(assessmentSessions).where(eq(assessmentSessions.id, r.sessionId)))[0];
  const course = (await db.select().from(courses).where(eq(courses.id, sess.courseId)))[0];
  const changes = await db.select().from(scheduleChangeRequests).where(eq(scheduleChangeRequests.requestId, r.id));
  return NextResponse.json({ request: r, group, members, options, confirmed, session: sess, course, changes });
}

export async function POST(req: NextRequest) {
  const { ref, token, type, reason, proposedStart } = await req.json();
  if (!ref || !token || !type || !reason) return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  const rows = await db.select().from(scheduleRequests).where(eq(scheduleRequests.referenceCode, ref));
  if (!rows.length) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  const r = rows[0];
  if (r.trackingTokenHash !== hashToken(token)) return NextResponse.json({ error: "Token tidak valid" }, { status: 403 });
  if (type === "cancel" && r.status === "cancelled") return NextResponse.json({ error: "Sudah dibatalkan" }, { status: 400 });
  await db.insert(scheduleChangeRequests).values({ requestId: r.id, type, reason, proposedStart: proposedStart ? new Date(proposedStart) : null, status: "pending" });
  if (type === "cancel") { /* status stays until lecturer approves; mark note */ }
  return NextResponse.json({ ok: true, message: "Permintaan terkirim dan menunggu persetujuan dosen." });
}
