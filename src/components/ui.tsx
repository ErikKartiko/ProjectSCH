"use client";
import React from "react";
import Link from "next/link";

export const inputCls = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 bg-white";
export const labelCls = "block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide";
export const btnPrimary = "inline-flex items-center gap-2 rounded-lg bg-[#0f2a5c] text-white px-4 py-2 text-sm font-semibold hover:bg-[#1d4ed8] transition disabled:opacity-50";
export const btnOutline = "inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50 transition";
export const btnDanger = "inline-flex items-center gap-2 rounded-lg bg-red-600 text-white px-4 py-2 text-sm font-semibold hover:bg-red-700";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;
}
export function Badge({ children, color = "slate" }: { children: React.ReactNode; color?: string }) {
  const map: Record<string, string> = {
    green: "bg-green-100 text-green-800 border-green-200", orange: "bg-orange-100 text-orange-800 border-orange-200",
    red: "bg-red-100 text-red-800 border-red-200", blue: "bg-blue-100 text-blue-800 border-blue-200",
    slate: "bg-slate-100 text-slate-700 border-slate-200", purple: "bg-purple-100 text-purple-800 border-purple-200",
  };
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${map[color] || map.slate}`}>{children}</span>;
}
export function statusBadge(status: string) {
  const s = status.toLowerCase();
  if (s === "approved" || s === "confirmed" || s === "open" || s === "completed" || s === "sent") return <Badge color="green">{status}</Badge>;
  if (s === "pending" || s === "draft") return <Badge color="orange">{status}</Badge>;
  if (s === "rejected" || s === "cancelled" || s === "closed" || s === "failed") return <Badge color="red">{status}</Badge>;
  if (s === "revision_requested") return <Badge color="purple">Revisi Diminta</Badge>;
  return <Badge color="blue">{status}</Badge>;
}
export function EmptyState({ title, desc }: { title: string; desc?: string }) {
  return <div className="py-12 text-center"><div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 text-xl">○</div><p className="font-semibold text-slate-700">{title}</p>{desc && <p className="text-sm text-slate-500 mt-1">{desc}</p>}</div>;
}
export function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return <Card className="p-5"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-[#0f2a5c]">{value}</p>{sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}</Card>;
}
export function Toast({ msg }: { msg: string }) { return msg ? <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-slate-900 text-white px-5 py-3 shadow-xl text-sm">{msg}</div> : null; }

export function Sidebar({ user }: { user: { name: string; role: string; email: string } }) {
  const isAdmin = user.role === "admin";
  const links = isAdmin ? [
    { href: "/admin", label: "Dashboard Admin" }, { href: "/admin/faculties", label: "Fakultas" }, { href: "/admin/study-programs", label: "Program Studi" },
    { href: "/admin/lecturers", label: "Dosen" }, { href: "/admin/courses", label: "Mata Kuliah" }, { href: "/admin/academic-periods", label: "Tahun Akademik" },
    { href: "/admin/monitoring", label: "Monitoring & Email" }, { href: "/admin/settings", label: "Pengaturan Sistem" }, { href: "/calendar", label: "Kalender Institusi" },
  ] : [
    { href: "/dashboard", label: "Dashboard" }, { href: "/dashboard/courses", label: "Mata Kuliah" }, { href: "/dashboard/sessions", label: "Sesi Ujian" },
    { href: "/dashboard/requests", label: "Pengajuan Jadwal" }, { href: "/dashboard/calendar", label: "Kalender Saya" }, { href: "/dashboard/availability", label: "Agenda Saya" },
    { href: "/dashboard/reports", label: "Laporan" }, { href: "/calendar", label: "Kalender Publik" },
  ];
  return (
    <div className="flex min-h-screen">
      <aside className="hidden md:flex w-64 flex-col bg-[#0f2a5c] text-white p-5 sticky top-0 h-screen">
        <Link href="/" className="mb-1"><span className="text-xl font-extrabold tracking-tight">Project Scheduler</span></Link>
        <p className="text-xs text-blue-200 mb-6">Sistem Penjadwalan Ujian Project</p>
        <div className="rounded-xl bg-white/10 p-3 mb-5"><p className="font-semibold text-sm">{user.name}</p><p className="text-xs text-blue-200">{user.email}</p><Badge color="blue">{isAdmin ? "Super Admin" : "Dosen"}</Badge></div>
        <nav className="space-y-1 flex-1">{links.map(l => <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2 text-sm hover:bg-white/10">{l.label}</Link>)}</nav>
        <form action="/api/auth/logout" method="POST"><button className="w-full rounded-lg bg-red-600 py-2 text-sm font-semibold">Keluar</button></form>
      </aside>
      <div className="flex-1 min-w-0">
        <header className="md:hidden sticky top-0 z-40 bg-[#0f2a5c] text-white p-4 flex items-center justify-between">
          <span className="font-bold">Project Scheduler</span>
          <form action="/api/auth/logout" method="POST"><button className="text-xs bg-red-600 px-3 py-1.5 rounded-lg">Keluar</button></form>
        </header>
        <nav className="md:hidden flex gap-2 overflow-x-auto p-3 bg-white border-b">{links.map(l => <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-full border px-3 py-1.5 text-xs">{l.label}</Link>)}</nav>
        <main className="p-4 md:p-8 max-w-7xl mx-auto w-full"></main>
      </div>
    </div>
  );
}
// Layout wrapper that actually renders children inside main
export function DashboardShell({ user, children }: { user: { name: string; role: string; email: string }; children: React.ReactNode }) {
  const isAdmin = user.role === "admin";
  const links = isAdmin ? [
    { href: "/admin", label: "Dashboard Admin" }, { href: "/admin/faculties", label: "Fakultas" }, { href: "/admin/study-programs", label: "Program Studi" },
    { href: "/admin/lecturers", label: "Dosen" }, { href: "/admin/courses", label: "Mata Kuliah" }, { href: "/admin/academic-periods", label: "Tahun Akademik" },
    { href: "/admin/monitoring", label: "Monitoring & Email" }, { href: "/admin/settings", label: "Pengaturan Sistem" }, { href: "/calendar", label: "Kalender Institusi" },
  ] : [
    { href: "/dashboard", label: "Dashboard" }, { href: "/dashboard/courses", label: "Mata Kuliah" }, { href: "/dashboard/sessions", label: "Sesi Ujian" },
    { href: "/dashboard/requests", label: "Pengajuan Jadwal" }, { href: "/dashboard/calendar", label: "Kalender Saya" }, { href: "/dashboard/availability", label: "Agenda Saya" },
    { href: "/dashboard/reports", label: "Laporan" }, { href: "/calendar", label: "Kalender Publik" },
  ];
  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="hidden md:flex w-64 flex-col bg-[#0f2a5c] text-white p-5 fixed inset-y-0 left-0 z-40">
        <Link href="/" className="mb-1"><span className="text-xl font-extrabold">Project Scheduler</span></Link>
        <p className="text-xs text-blue-200 mb-6">Penjadwalan Ujian Project</p>
        <div className="rounded-xl bg-white/10 p-3 mb-5"><p className="font-semibold text-sm">{user.name}</p><p className="text-xs text-blue-200 truncate">{user.email}</p><span className="mt-2 inline-block"><Badge color="blue">{isAdmin ? "Super Admin" : "Dosen"}</Badge></span></div>
        <nav className="space-y-1 flex-1 overflow-y-auto">{links.map(l => <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2 text-sm hover:bg-white/10">{l.label}</Link>)}</nav>
        <form action="/api/auth/logout" method="POST"><button className="w-full rounded-lg bg-red-600 py-2 text-sm font-semibold">Keluar</button></form>
      </aside>
      <div className="md:ml-64">
        <header className="md:hidden sticky top-0 z-40 bg-[#0f2a5c] text-white p-4 flex items-center justify-between">
          <span className="font-bold">Project Scheduler</span>
          <form action="/api/auth/logout" method="POST"><button className="text-xs bg-red-600 px-3 py-1.5 rounded-lg">Keluar</button></form>
        </header>
        <nav className="md:hidden flex gap-2 overflow-x-auto p-3 bg-white border-b">{links.map(l => <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-full border px-3 py-1.5 text-xs">{l.label}</Link>)}</nav>
        <main className="p-4 md:p-8 max-w-7xl mx-auto w-full">{children}</main>
      </div>
    </div>
  );
}
