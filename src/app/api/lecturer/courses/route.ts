import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { courses, studyPrograms } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
export async function GET() {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role === "admin") return NextResponse.json(await db.select().from(courses));
  return NextResponse.json(await db.select().from(courses).where(eq(courses.lecturerId, user.id)));
}
export async function POST(req: NextRequest) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json();
  if (!b.code || !b.name) return NextResponse.json({ error: "Kode & nama wajib" }, { status: 400 });
  const [c] = await db.insert(courses).values({ code: b.code, name: b.name, studyProgramId: b.studyProgramId||null, lecturerId: user.id, sks: Number(b.sks||3), defaultDuration: Number(b.defaultDuration||20), bufferMinutes: Number(b.bufferMinutes??5), isActive: b.isActive!==false }).returning();
  return NextResponse.json({ ok: true, course: c });
}
export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json();
  await db.update(courses).set({ name: b.name, code: b.code, sks: Number(b.sks), defaultDuration: Number(b.defaultDuration), bufferMinutes: Number(b.bufferMinutes), isActive: b.isActive, studyProgramId: b.studyProgramId||null }).where(eq(courses.id, b.id));
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  await db.delete(courses).where(eq(courses.id, id!));
  return NextResponse.json({ ok: true });
}
