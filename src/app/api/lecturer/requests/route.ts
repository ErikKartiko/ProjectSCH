import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { scheduleRequests, scheduleOptions, projectGroups, assessmentSessions, courses, confirmedSchedules, scheduleDecisions, scheduleChangeRequests, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getCurrentUser, fmtDateTime } from "@/lib/auth";
import { checkConflict, resolveDuration } from "@/lib/conflict";
import { sendEmail, emailTemplate } from "@/lib/email";

async function loadRequest(id: string) {
  const r = (await db.select().from(scheduleRequests).where(eq(scheduleRequests.id, id)))[0];
  if (!r) return null;
  const group = (await db.select().from(projectGroups).where(eq(projectGroups.id, r.groupId)))[0];
  const sess = (await db.select().from(assessmentSessions).where(eq(assessmentSessions.id, r.sessionId)))[0];
  const course = (await db.select().from(courses).where(eq(courses.id, sess.courseId)))[0];
  const options = await db.select().from(scheduleOptions).where(eq(scheduleOptions.requestId, r.id));
  const confirmed = await db.select().from(confirmedSchedules).where(eq(confirmedSchedules.requestId, r.id));
  const changes = await db.select().from(scheduleChangeRequests).where(eq(scheduleChangeRequests.requestId, r.id));
  return { r, group, sess, course, options, confirmed, changes };
}

export async function GET() {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sess = await db.select().from(assessmentSessions).where(eq(assessmentSessions.lecturerId, user.id));
  const ids = sess.map(s=>s.id);
  const all = await db.select({ r: scheduleRequests, g: projectGroups, s: assessmentSessions, c: courses }).from(scheduleRequests)
    .innerJoin(projectGroups, eq(scheduleRequests.groupId, projectGroups.id))
    .innerJoin(assessmentSessions, eq(scheduleRequests.sessionId, assessmentSessions.id))
    .innerJoin(courses, eq(assessmentSessions.courseId, courses.id))
    .where(eq(assessmentSessions.lecturerId, user.id));
  return NextResponse.json(all);
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json();
  const data = await loadRequest(b.requestId);
  if (!data) return NextResponse.json({ error: "Pengajuan tidak ditemukan" }, { status: 404 });
  const { r, group, sess, course } = data;
  if (sess.lecturerId !== user.id && user.role !== "admin") return NextResponse.json({ error: "Bukan sesi Anda" }, { status: 403 });
  const duration = resolveDuration(group.customDuration, sess.defaultDuration, course?.defaultDuration);
  const buffer = sess.bufferMinutes ?? course?.bufferMinutes ?? 5;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  const trackingUrl = `${appUrl}/tracking`; // token not exposed to lecturer; student uses own token

  async function notify(statusLabel: string, note?: string, schedule?: string) {
    await sendEmail(group.leaderEmail, `[Project Scheduler] Status Pengajuan ${r.referenceCode}: ${statusLabel}`, "decision",
      emailTemplate({ title: "Keputusan Jadwal Ujian", group: group.name, course: course?.name||"", projectTitle: group.title, ref: r.referenceCode, status: statusLabel, note, schedule, trackingUrl }));
  }

  if (b.action === "approve") {
    const opt = data.options.find((o:any)=>o.id===b.optionId);
    const start = b.customStart ? new Date(b.customStart) : opt ? new Date(opt.startAt) : null;
    if (!start) return NextResponse.json({ error: "Pilih alternatif waktu" }, { status: 400 });
    if (sess.examStart && start < new Date(sess.examStart)) return NextResponse.json({ error: "Di luar periode pelaksanaan ujian" }, { status: 400 });
    if (sess.examEnd && start > new Date(sess.examEnd)) return NextResponse.json({ error: "Di luar periode pelaksanaan ujian" }, { status: 400 });
    // exclude existing confirmed for this request (reschedule approval)
    const existing = data.confirmed.find((c:any)=>c.status==="confirmed");
    const check = await checkConflict(user.id, start, duration, buffer, existing?.id);
    if (!check.ok) return NextResponse.json({ error: "Jadwal tidak dapat disetujui karena berbenturan dengan agenda atau jadwal ujian dosen.", conflicts: check.conflicts.map(c=>c.message) }, { status: 409 });
    if (existing) await db.update(confirmedSchedules).set({ status: "cancelled" }).where(eq(confirmedSchedules.id, existing.id));
    await db.insert(confirmedSchedules).values({ requestId: r.id, groupId: r.groupId, sessionId: r.sessionId, lecturerId: user.id, startAt: start, endAt: check.end, bufferMinutes: buffer, status: "confirmed" });
    await db.update(scheduleRequests).set({ status: "approved", lecturerNote: b.reason || null, updatedAt: new Date() }).where(eq(scheduleRequests.id, r.id));
    await db.insert(scheduleDecisions).values({ requestId: r.id, lecturerId: user.id, action: "approved", reason: b.reason });
    if (b.changeId) await db.update(scheduleChangeRequests).set({ status: "approved" }).where(eq(scheduleChangeRequests.id, b.changeId));
    await notify("Disetujui", b.reason, fmtDateTime(start));
    return NextResponse.json({ ok: true, message: "Jadwal disetujui dan terbit di kalender publik." });
  }
  if (b.action === "reject") {
    if (!b.reason) return NextResponse.json({ error: "Alasan penolakan wajib diisi" }, { status: 400 });
    await db.update(scheduleRequests).set({ status: "rejected", lecturerNote: b.reason, updatedAt: new Date() }).where(eq(scheduleRequests.id, r.id));
    await db.insert(scheduleDecisions).values({ requestId: r.id, lecturerId: user.id, action: "rejected", reason: b.reason });
    if (b.changeId) await db.update(scheduleChangeRequests).set({ status: "rejected" }).where(eq(scheduleChangeRequests.id, b.changeId));
    await notify("Ditolak", b.reason);
    return NextResponse.json({ ok: true });
  }
  if (b.action === "revision") {
    if (!b.reason) return NextResponse.json({ error: "Catatan revisi wajib diisi" }, { status: 400 });
    await db.update(scheduleRequests).set({ status: "revision_requested", lecturerNote: b.reason, updatedAt: new Date() }).where(eq(scheduleRequests.id, r.id));
    await db.insert(scheduleDecisions).values({ requestId: r.id, lecturerId: user.id, action: "revision", reason: b.reason });
    await notify("Revisi Diminta", b.reason);
    return NextResponse.json({ ok: true });
  }
  if (b.action === "offer") {
    if (!b.customStart) return NextResponse.json({ error: "Waktu tawaran wajib diisi" }, { status: 400 });
    const start = new Date(b.customStart);
    const check = await checkConflict(user.id, start, duration, buffer);
    if (!check.ok) return NextResponse.json({ error: "Waktu tawaran bentrok dengan agenda/jadwal dosen.", conflicts: check.conflicts.map(c=>c.message) }, { status: 409 });
    await db.update(scheduleRequests).set({ status: "revision_requested", lecturerNote: `Dosen menawarkan waktu: ${fmtDateTime(start)}. ${b.reason||""}`, updatedAt: new Date() }).where(eq(scheduleRequests.id, r.id));
    await db.insert(scheduleDecisions).values({ requestId: r.id, lecturerId: user.id, action: "offered", reason: b.reason, offeredStart: start });
    await notify("Waktu Alternatif Ditawarkan", b.reason, fmtDateTime(start));
    return NextResponse.json({ ok: true });
  }
  if (b.action === "complete") {
    const conf = data.confirmed.find((c:any)=>c.status==="confirmed");
    if (conf) await db.update(confirmedSchedules).set({ status: "completed" }).where(eq(confirmedSchedules.id, conf.id));
    await db.insert(scheduleDecisions).values({ requestId: r.id, lecturerId: user.id, action: "completed" });
    return NextResponse.json({ ok: true });
  }
  if (b.action === "cancel_approve") {
    await db.update(scheduleRequests).set({ status: "cancelled", lecturerNote: b.reason||"Dibatalkan", updatedAt: new Date() }).where(eq(scheduleRequests.id, r.id));
    for (const c of data.confirmed) await db.update(confirmedSchedules).set({ status: "cancelled" }).where(eq(confirmedSchedules.id, c.id));
    if (b.changeId) await db.update(scheduleChangeRequests).set({ status: "approved" }).where(eq(scheduleChangeRequests.id, b.changeId));
    await db.insert(scheduleDecisions).values({ requestId: r.id, lecturerId: user.id, action: "cancelled", reason: b.reason });
    await notify("Dibatalkan", b.reason);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Aksi tidak dikenal" }, { status: 400 });
}
