import Link from "next/link";
import { db } from "@/db";
import { confirmedSchedules, assessmentSessions, courses, projectGroups, users, faculties, studyPrograms } from "@/db/schema";
import { eq } from "drizzle-orm";
import { fmtDateTime } from "@/lib/auth";
import { Card, Badge } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Detail({ params }: { params: Promise<any> }) {
  const { id } = await params;
  const rows = await db.select({ s: confirmedSchedules, g: projectGroups, sess: assessmentSessions, c: courses, u: users, f: faculties, sp: studyPrograms })
    .from(confirmedSchedules).innerJoin(projectGroups, eq(confirmedSchedules.groupId, projectGroups.id))
    .innerJoin(assessmentSessions, eq(confirmedSchedules.sessionId, assessmentSessions.id))
    .innerJoin(courses, eq(assessmentSessions.courseId, courses.id)).innerJoin(users, eq(confirmedSchedules.lecturerId, users.id))
    .leftJoin(studyPrograms, eq(courses.studyProgramId, studyPrograms.id)).leftJoin(faculties, eq(studyPrograms.facultyId, faculties.id))
    .where(eq(confirmedSchedules.id, id));
  if (!rows.length) return <main className="p-8"><p>Jadwal tidak ditemukan.</p><Link href="/calendar" className="text-blue-700">← Kalender</Link></main>;
  const r:any = rows[0];
  return <main className="max-w-3xl mx-auto px-4 py-10"><Link href="/calendar" className="text-sm text-blue-700 font-semibold">← Kalender Publik</Link>
    <Card className="p-8 mt-4"><Badge color="green">{r.s.status}</Badge><h1 className="text-2xl font-extrabold mt-3">{r.g.name} — {r.g.title}</h1>
    <div className="mt-6 space-y-2 text-sm">
      <p><b>Tanggal & Waktu:</b> {fmtDateTime(r.s.startAt)} s.d. {fmtDateTime(r.s.endAt)} (buffer {r.s.bufferMinutes} menit)</p>
      <p><b>Mata Kuliah:</b> {r.c.name} ({r.c.code})</p><p><b>Dosen:</b> {r.u.name}</p>
      <p><b>Fakultas / Prodi:</b> {r.f?.name||"-"} / {r.sp?.name||"-"}</p>
      <p><b>Sesi:</b> {r.sess.name}</p><p><b>Lokasi:</b> {r.sess.location||"-"}</p>
      {r.sess.meetingLink && <p><b>Link Meeting:</b> <a className="text-blue-700 underline" href={r.sess.meetingLink}>{r.sess.meetingLink}</a></p>}
      <p><b>Deskripsi Project:</b> {r.g.description||"-"}</p>
    </div><p className="mt-6 text-xs text-slate-500">Data pribadi mahasiswa (email, NIM, telepon) tidak ditampilkan di halaman publik.</p></Card></main>;
}
