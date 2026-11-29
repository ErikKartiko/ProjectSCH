import { db } from "@/db";
import { confirmedSchedules, lecturerAvailability } from "@/db/schema";
import { eq, and, lt, gt, ne } from "drizzle-orm";

export function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) {
  return aStart < bEnd && bStart < aEnd;
}

/** Check conflict for lecturer: confirmed schedules with buffer + busy agenda.
 * Interval model: [start, end+buffer) */
export async function checkConflict(lecturerId: string, start: Date, durationMin: number, bufferMin: number, excludeScheduleId?: string) {
  const end = new Date(start.getTime() + durationMin * 60000);
  const endWithBuffer = new Date(end.getTime() + bufferMin * 60000);
  const conflicts: { type: string; message: string; start: Date; end: Date }[] = [];

  const schedules = await db.select().from(confirmedSchedules)
    .where(and(eq(confirmedSchedules.lecturerId, lecturerId), eq(confirmedSchedules.status, "confirmed")));
  for (const s of schedules) {
    if (excludeScheduleId && s.id === excludeScheduleId) continue;
    const sStart = new Date(s.startAt);
    const sEndBuf = new Date(new Date(s.endAt).getTime() + (s.bufferMinutes || 0) * 60000);
    // new interval [start, end+buffer) vs existing [sStart, sEndBuf)
    if (overlaps(start, endWithBuffer, sStart, sEndBuf)) {
      conflicts.push({ type: "schedule", message: `Bentrok dengan jadwal terkonfirmasi ${sStart.toLocaleString("id-ID")} – ${new Date(s.endAt).toLocaleString("id-ID")}`, start: sStart, end: new Date(s.endAt) });
    }
  }
  const busy = await db.select().from(lecturerAvailability).where(eq(lecturerAvailability.lecturerId, lecturerId));
  for (const b of busy) {
    if (overlaps(start, end, new Date(b.startAt), new Date(b.endAt))) {
      conflicts.push({ type: "busy", message: `Bentrok dengan agenda sibuk: ${b.title} (${new Date(b.startAt).toLocaleString("id-ID")} – ${new Date(b.endAt).toLocaleString("id-ID")})`, start: new Date(b.startAt), end: new Date(b.endAt) });
    }
  }
  return { ok: conflicts.length === 0, conflicts, end, endWithBuffer };
}

export function resolveDuration(groupDuration: number | null | undefined, sessionDuration: number | null | undefined, courseDuration: number | null | undefined) {
  return groupDuration || sessionDuration || courseDuration || 20;
}
