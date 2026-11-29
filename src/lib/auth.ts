import { cookies } from "next/headers";
import { db } from "@/db";
import { users, sessionsAuth } from "@/db/schema";
import { eq, gt } from "drizzle-orm";
import crypto from "crypto";

export function hashToken(t: string) { return crypto.createHash("sha256").update(t).digest("hex"); }
export function genToken() { return crypto.randomBytes(24).toString("hex"); }
export function genRef() { return "PS-" + crypto.randomBytes(4).toString("hex").toUpperCase(); }

export async function getCurrentUser() {
  const c = await cookies();
  const token = c.get("ps_session")?.value;
  if (!token) return null;
  const rows = await db.select({ user: users }).from(sessionsAuth)
    .innerJoin(users, eq(sessionsAuth.userId, users.id))
    .where(eq(sessionsAuth.tokenHash, hashToken(token)));
  if (!rows.length) return null;
  const s = rows[0];
  // check expiry via separate query
  const exp = await db.select().from(sessionsAuth).where(eq(sessionsAuth.tokenHash, hashToken(token)));
  if (!exp.length || exp[0].expiresAt < new Date()) return null;
  return s.user;
}
export async function requireUser() { const u = await getCurrentUser(); if (!u) throw new Error("Unauthorized"); return u; }
export async function requireAdmin() { const u = await requireUser(); if (u.role !== "admin") throw new Error("Forbidden: admin only"); return u; }
export async function setSession(userId: string) {
  const token = genToken();
  const expires = new Date(Date.now() + 7 * 24 * 3600 * 1000);
  await db.insert(sessionsAuth).values({ userId, tokenHash: hashToken(token), expiresAt: expires });
  const c = await cookies();
  c.set("ps_session", token, { httpOnly: true, path: "/", maxAge: 7 * 24 * 3600, sameSite: "lax" });
  return token;
}
export async function clearSession() {
  const c = await cookies();
  const token = c.get("ps_session")?.value;
  if (token) await db.delete(sessionsAuth).where(eq(sessionsAuth.tokenHash, hashToken(token)));
  c.delete("ps_session");
}
export function fmtDate(d: Date | string | null) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
}
export function fmtDateTime(d: Date | string | null) {
  if (!d) return "-";
  const dt = new Date(d);
  return dt.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }) + " • " + dt.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }) + " WIB";
}
export function fmtTime(d: Date | string | null) {
  if (!d) return "-";
  return new Date(d).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
}
