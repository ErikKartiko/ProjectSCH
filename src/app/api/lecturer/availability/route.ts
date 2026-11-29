import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { lecturerAvailability } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
export async function GET() {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await db.select().from(lecturerAvailability).where(eq(lecturerAvailability.lecturerId, user.id)));
}
export async function POST(req: NextRequest) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json();
  if (!b.title || !b.startAt || !b.endAt) return NextResponse.json({ error: "Judul & waktu wajib" }, { status: 400 });
  if (new Date(b.startAt) >= new Date(b.endAt)) return NextResponse.json({ error: "Waktu mulai harus lebih awal dari waktu selesai" }, { status: 400 });
  const [row] = await db.insert(lecturerAvailability).values({ lecturerId: user.id, title: b.title, type: b.type||"busy", startAt: new Date(b.startAt), endAt: new Date(b.endAt), description: b.description }).returning();
  return NextResponse.json({ ok: true, row });
}
export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser(); if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  await db.delete(lecturerAvailability).where(and(eq(lecturerAvailability.id, id!), eq(lecturerAvailability.lecturerId, user.id)));
  return NextResponse.json({ ok: true });
}
