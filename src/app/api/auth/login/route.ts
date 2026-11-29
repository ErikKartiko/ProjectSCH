import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, activityLogs } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { setSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  if (!email || !password) return NextResponse.json({ error: "Email dan password wajib diisi" }, { status: 400 });
  const rows = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
  if (!rows.length) return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
  const user = rows[0];
  if (!user.isActive) return NextResponse.json({ error: "Akun nonaktif" }, { status: 403 });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
  await setSession(user.id);
  await db.insert(activityLogs).values({ userId: user.id, action: "login", details: `Login ${user.email}` });
  return NextResponse.json({ ok: true, role: user.role, redirect: user.role === "admin" ? "/admin" : "/dashboard" });
}
