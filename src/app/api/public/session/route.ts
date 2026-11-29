import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { submissionLinks, assessmentSessions, courses, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { resolveDuration } from "@/lib/conflict";
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) return NextResponse.json({ error: "Token wajib diisi" }, { status: 400 });
  const links = await db.select().from(submissionLinks).where(eq(submissionLinks.token, token));
  if (!links.length || !links[0].isActive) return NextResponse.json({ error: "Tautan tidak valid atau nonaktif" }, { status: 404 });
  const sess = (await db.select().from(assessmentSessions).where(eq(assessmentSessions.id, links[0].sessionId)))[0];
  const course = (await db.select().from(courses).where(eq(courses.id, sess.courseId)))[0];
  const lecturer = (await db.select().from(users).where(eq(users.id, sess.lecturerId)))[0];
  return NextResponse.json({ session: sess, course, lecturer, duration: resolveDuration(null, sess.defaultDuration, course?.defaultDuration) });
}
