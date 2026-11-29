import { db } from "@/db";
import { emailLogs } from "@/db/schema";

export async function sendEmail(to: string, subject: string, type: string, htmlBody: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Project Scheduler <onboarding@resend.dev>";
  let status = "simulated";
  let error: string | null = null;
  if (apiKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, subject, html: htmlBody }),
      });
      if (!res.ok) { status = "failed"; error = await res.text(); }
      else status = "sent";
    } catch (e: any) { status = "failed"; error = String(e?.message || e); }
  }
  await db.insert(emailLogs).values({ recipient: to, subject, type, status, errorMessage: error });
  return { status, error };
}

export function emailTemplate(opts: { title: string; group: string; course: string; projectTitle: string; ref: string; status: string; schedule?: string; note?: string; trackingUrl?: string }) {
  return `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
  <div style="background:#0f2a5c;color:#fff;padding:24px"><h1 style="margin:0;font-size:22px">Project Scheduler</h1><p style="margin:6px 0 0;opacity:.85">Sistem Penjadwalan Ujian & Presentasi Project</p></div>
  <div style="padding:24px;color:#1e293b">
  <h2 style="margin-top:0">${opts.title}</h2>
  <table style="width:100%;border-collapse:collapse;font-size:14px">
  <tr><td style="padding:6px 0;color:#64748b">Kelompok</td><td><b>${opts.group}</b></td></tr>
  <tr><td style="padding:6px 0;color:#64748b">Mata Kuliah</td><td>${opts.course}</td></tr>
  <tr><td style="padding:6px 0;color:#64748b">Judul Project</td><td>${opts.projectTitle}</td></tr>
  <tr><td style="padding:6px 0;color:#64748b">Kode Referensi</td><td><b>${opts.ref}</b></td></tr>
  <tr><td style="padding:6px 0;color:#64748b">Status</td><td><b>${opts.status}</b></td></tr>
  ${opts.schedule ? `<tr><td style="padding:6px 0;color:#64748b">Jadwal</td><td><b>${opts.schedule}</b></td></tr>` : ""}
  ${opts.note ? `<tr><td style="padding:6px 0;color:#64748b">Catatan</td><td>${opts.note}</td></tr>` : ""}
  </table>
  ${opts.trackingUrl ? `<p style="margin-top:20px"><a href="${opts.trackingUrl}" style="background:#1d4ed8;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Lacak Pengajuan</a></p>` : ""}
  <p style="color:#94a3b8;font-size:12px;margin-top:24px">Email ini dikirim otomatis oleh Project Scheduler. Jangan membalas email ini.</p>
  </div></div>`;
}
