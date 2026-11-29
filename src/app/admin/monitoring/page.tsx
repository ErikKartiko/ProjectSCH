import { redirect } from "next/navigation";
import { getCurrentUser, fmtDateTime } from "@/lib/auth";
import { db } from "@/db";
import { emailLogs, activityLogs, scheduleRequests, confirmedSchedules } from "@/db/schema";
import { desc } from "drizzle-orm";
import { Card } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Page(){
  const user = await getCurrentUser(); if(!user) redirect("/login");
  const emails = await db.select().from(emailLogs).orderBy(desc(emailLogs.createdAt)).limit(50);
  const acts = await db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)).limit(50);
  const reqs = await db.select().from(scheduleRequests).orderBy(desc(scheduleRequests.createdAt)).limit(20);
  return <div><h1 className="text-2xl font-extrabold text-[#0f2a5c]">Monitoring Sistem</h1>
  <div className="grid md:grid-cols-3 gap-3 mt-5">{[["Email Terkirim",emails.filter(e=>e.status==="sent").length],["Email Simulasi (tanpa Resend key)",emails.filter(e=>e.status==="simulated").length],["Email Gagal",emails.filter(e=>e.status==="failed").length]].map(([l,v]:any)=><Card key={l} className="p-4"><p className="text-xs text-slate-500">{l}</p><p className="text-2xl font-bold">{v}</p></Card>)}</div>
  <Card className="p-5 mt-5"><h2 className="font-bold">Log Email</h2><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 text-left"><tr><th className="p-2">Waktu</th><th className="p-2">Penerima</th><th className="p-2">Subjek</th><th className="p-2">Jenis</th><th className="p-2">Status</th><th className="p-2">Error</th></tr></thead><tbody>{emails.map((e:any)=><tr key={e.id} className="border-t"><td className="p-2">{fmtDateTime(e.createdAt)}</td><td className="p-2">{e.recipient}</td><td className="p-2">{e.subject}</td><td className="p-2">{e.type}</td><td className="p-2">{e.status}</td><td className="p-2 text-red-600">{e.errorMessage||"-"}</td></tr>)}</tbody></table></div></Card>
  <Card className="p-5 mt-5"><h2 className="font-bold">Log Aktivitas</h2>{acts.map((a:any)=><p key={a.id} className="border-t py-2 text-sm">{fmtDateTime(a.createdAt)} — {a.action} — {a.details}</p>)}</Card>
  <Card className="p-5 mt-5"><h2 className="font-bold">Pengajuan Terbaru</h2>{reqs.map((r:any)=><p key={r.id} className="border-t py-2 text-sm">{r.referenceCode} — {r.status} — {fmtDateTime(r.createdAt)}</p>)}</Card></div>;
}
