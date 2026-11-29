import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { submissionLinks, assessmentSessions, courses, projectGroups, groupMembers, scheduleRequests, scheduleOptions, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { genRef, hashToken, fmtDateTime } from "@/lib/auth";
import { resolveDuration } from "@/lib/conflict";
import { sendEmail, emailTemplate } from "@/lib/email";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { token, groupName, title, description, leaderName, leaderEmail, leaderPhone, members, options } = body;
  if (!token || !groupName || !title || !leaderName || !leaderEmail || !members?.length || !options?.length)
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(leaderEmail)) return NextResponse.json({ error: "Email ketua tidak valid" }, { status: 400 });
  if (options.length > 3) return NextResponse.json({ error: "Maksimal 3 alternatif waktu" }, { status: 400 });
  const nims = members.map((m:any)=>m.nim);
  if (new Set(nims).size !== nims.length) return NextResponse.json({ error: "NIM duplikat dalam kelompok" }, { status: 400 });

  const linkRows = await db.select().from(submissionLinks).where(eq(submissionLinks.token, token));
  if (!linkRows.length || !linkRows[0].isActive) return NextResponse.json({ error: "Tautan pengajuan tidak valid atau nonaktif" }, { status: 404 });
  const sessionId = linkRows[0].sessionId;
  const sessRows = await db.select().from(assessmentSessions).where(eq(assessmentSessions.id, sessionId));
  if (!sessRows.length) return NextResponse.json({ error: "Sesi tidak ditemukan" }, { status: 404 });
  const sess = sessRows[0];
  if (sess.status !== "open") return NextResponse.json({ error: "Sesi sudah tidak menerima pengajuan (status: " + sess.status + ")" }, { status: 400 });
  const now = new Date();
  if (sess.submissionStart && now < new Date(sess.submissionStart)) return NextResponse.json({ error: "Periode pengajuan belum dibuka" }, { status: 400 });
  if (sess.submissionEnd && now > new Date(sess.submissionEnd)) return NextResponse.json({ error: "Periode pengajuan telah berakhir" }, { status: 400 });

  // duplicate check by group name in same session
  const dup = await db.select().from(projectGroups).where(and(eq(projectGroups.sessionId, sessionId), eq(projectGroups.name, groupName)));
  if (dup.length) {
    const reqs = await db.select().from(scheduleRequests).where(eq(scheduleRequests.groupId, dup[0].id));
    return NextResponse.json({ error: "Kelompok ini sudah pernah mengajukan untuk sesi ini. Gunakan halaman pelacakan dengan kode referensi & token Anda.", referenceCode: reqs[0]?.referenceCode }, { status: 409 });
  }
  // capacity
  const allGroups = await db.select().from(projectGroups).where(eq(projectGroups.sessionId, sessionId));
  if (sess.maxGroups && allGroups.length >= sess.maxGroups) return NextResponse.json({ error: "Kuota kelompok sesi ini telah penuh" }, { status: 400 });

  // validate options within exam period
  for (const o of options) {
    const d = new Date(o);
    if (isNaN(d.getTime())) return NextResponse.json({ error: "Format waktu alternatif tidak valid" }, { status: 400 });
    if (sess.examStart && d < new Date(sess.examStart)) return NextResponse.json({ error: `Alternatif ${o} di luar periode pelaksanaan ujian` }, { status: 400 });
    if (sess.examEnd && d > new Date(sess.examEnd)) return NextResponse.json({ error: `Alternatif ${o} di luar periode pelaksanaan ujian` }, { status: 400 });
  }

  const courseRows = await db.select().from(courses).where(eq(courses.id, sess.courseId));
  const duration = resolveDuration(null, sess.defaultDuration, courseRows[0]?.defaultDuration);

  const trackingToken = crypto.randomUUID().replace(/-/g,"") + crypto.randomUUID().replace(/-/g,"");
  const ref = genRef();
  const [group] = await db.insert(projectGroups).values({ sessionId, name: groupName, title, description, leaderName, leaderEmail, leaderPhone, customDuration: null }).returning();
  for (const m of members) await db.insert(groupMembers).values({ groupId: group.id, nim: m.nim, name: m.name, isLeader: !!m.isLeader });
  const [request] = await db.insert(scheduleRequests).values({ groupId: group.id, sessionId, referenceCode: ref, trackingTokenHash: hashToken(trackingToken), status: "pending" }).returning();
  for (const o of options) await db.insert(scheduleOptions).values({ requestId: request.id, startAt: new Date(o) });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  const trackingUrl = `${appUrl}/tracking?ref=${ref}&token=${trackingToken}`;
  await sendEmail(leaderEmail, `[Project Scheduler] Pengajuan Jadwal Diterima — ${ref}`, "submission_received",
    emailTemplate({ title: "Pengajuan Jadwal Diterima", group: groupName, course: courseRows[0]?.name||"", projectTitle: title, ref, status: "Pending", trackingUrl }));
  return NextResponse.json({ ok: true, referenceCode: ref, trackingToken, trackingUrl, duration });
}
