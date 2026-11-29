import { redirect } from "next/navigation";
import { getCurrentUser, fmtDateTime } from "@/lib/auth";
import { db } from "@/db";
import { assessmentSessions, submissionLinks, courses, projectGroups, scheduleRequests } from "@/db/schema";
import { eq } from "drizzle-orm";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<any> }) {
  const user = await getCurrentUser(); if (!user) redirect("/login");
  const { id } = await params;
  const sess = (await db.select().from(assessmentSessions).where(eq(assessmentSessions.id, id)))[0];
  if (!sess) return <p>Sesi tidak ditemukan.</p>;
  if (sess.lecturerId !== user.id && user.role !== "admin") return <p className="text-red-600">Bukan sesi Anda.</p>;
  const links = await db.select().from(submissionLinks).where(eq(submissionLinks.sessionId, id));
  const course = (await db.select().from(courses).where(eq(courses.id, sess.courseId)))[0];
  const groups = await db.select().from(projectGroups).where(eq(projectGroups.sessionId, id));
  const reqs = await db.select().from(scheduleRequests).where(eq(scheduleRequests.sessionId, id));
  const base = process.env.NEXT_PUBLIC_APP_URL || "";
  return <div><Link href="/dashboard/sessions" className="text-sm text-blue-700 font-semibold">← Sesi Ujian</Link><h1 className="text-2xl font-extrabold text-[#0f2a5c] mt-2">{sess.name}</h1>
  <div className="rounded-2xl border bg-white p-5 mt-5 text-sm space-y-1"><p><b>Mata Kuliah:</b> {course?.name}</p><p><b>Status:</b> {sess.status}</p><p><b>Periode Pengajuan:</b> {fmtDateTime(sess.submissionStart)} – {fmtDateTime(sess.submissionEnd)}</p><p><b>Periode Ujian:</b> {fmtDateTime(sess.examStart)} – {fmtDateTime(sess.examEnd)}</p><p><b>Durasi:</b> {sess.defaultDuration||course?.defaultDuration} menit • Buffer {sess.bufferMinutes} • Maks {sess.maxGroups} kelompok</p><p><b>Lokasi:</b> {sess.location||"-"} {sess.meetingLink&&<>• <a className="text-blue-700 underline" href={sess.meetingLink}>{sess.meetingLink}</a></>}</p><p>{sess.description}</p></div>
  <div className="rounded-2xl border bg-white p-5 mt-4"><h2 className="font-bold">Tautan Pengajuan Mahasiswa</h2>{links.map((l:any)=><p key={l.id} className="text-sm break-all mt-2">{base}/submit/{l.token} <span className="text-slate-500">({l.isActive?"aktif":"nonaktif"})</span></p>)}{links.length===0&&<p className="text-sm text-slate-500">Belum ada tautan. Buat sesi baru untuk generate tautan.</p>}</div>
  <div className="rounded-2xl border bg-white p-5 mt-4"><h2 className="font-bold">Kelompok Terdaftar ({groups.length})</h2>{groups.map((g:any)=>{const r=reqs.find((x:any)=>x.groupId===g.id); return <div key={g.id} className="flex justify-between border-t py-3 text-sm"><span>{g.name} — {g.title} ({g.leaderName})</span>{r?<Link className="text-blue-700 font-semibold" href={`/dashboard/requests/${r.id}`}>{r.status}</Link>:<span>—</span>}</div>})}</div></div>;
}
