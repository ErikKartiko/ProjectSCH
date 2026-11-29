import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { faculties, studyPrograms, academicPeriods, courses, users, courseOfferings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import bcrypt from "bcryptjs";

const tables: any = { faculties, "study-programs": studyPrograms, "academic-periods": academicPeriods, courses, lecturers: users, offerings: courseOfferings };

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(); if (!user || user.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const type = req.nextUrl.searchParams.get("type");
  const t = tables[type!]; if (!t) return NextResponse.json({ error: "type invalid" }, { status: 400 });
  return NextResponse.json(await db.select().from(t));
}
export async function POST(req: NextRequest) {
  const user = await getCurrentUser(); if (!user || user.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const b = await req.json(); const t = tables[b.type]; if (!t) return NextResponse.json({ error: "type invalid" }, { status: 400 });
  const data = { ...b }; delete data.type;
  if (b.type === "lecturers") {
    if (!data.email || !data.password || !data.name) return NextResponse.json({ error: "Nama, email, password wajib" }, { status: 400 });
    data.passwordHash = await bcrypt.hash(data.password, 10); delete data.password; data.role = "lecturer";
  }
  if (b.type === "academic-periods") { if (data.startDate) data.startDate = new Date(data.startDate); if (data.endDate) data.endDate = new Date(data.endDate); }
  const rows: any = await db.insert(t).values(data).returning(); const row = Array.isArray(rows) ? rows[0] : rows;
  if (row?.passwordHash) delete row.passwordHash;
  return NextResponse.json({ ok: true, row });
}
export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser(); if (!user || user.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const b = await req.json(); const t = tables[b.type]; if (!t) return NextResponse.json({ error: "type invalid" }, { status: 400 });
  const data = { ...b }; delete data.type; delete data.id;
  if (b.type === "lecturers" && data.password) { data.passwordHash = await bcrypt.hash(data.password, 10); delete data.password; }
  if (b.type === "academic-periods") { if (data.startDate) data.startDate = new Date(data.startDate); if (data.endDate) data.endDate = new Date(data.endDate); }
  await db.update(t).set(data).where(eq(t.id, b.id));
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser(); if (!user || user.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const type = req.nextUrl.searchParams.get("type"); const id = req.nextUrl.searchParams.get("id");
  const t = tables[type!]; if (!t) return NextResponse.json({ error: "type invalid" }, { status: 400 });
  await db.delete(t).where(eq(t.id, id!));
  return NextResponse.json({ ok: true });
}
