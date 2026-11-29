"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export default function Page() {
  const [rows, setRows] = useState<any[]>([]); const [filter, setFilter] = useState("");
  useEffect(()=>{ fetch("/api/lecturer/requests").then(r=>r.json()).then(setRows); },[]);
  const filtered = filter ? rows.filter((x:any)=>x.r.status===filter) : rows;
  return <div><h1 className="text-2xl font-extrabold text-[#0f2a5c]">Pengajuan Jadwal</h1>
  <select className="mt-4 rounded-lg border px-3 py-2 text-sm" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">Semua Status</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="revision_requested">Revision</option><option value="cancelled">Cancelled</option></select>
  <div className="rounded-2xl border bg-white mt-4 overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 text-left"><tr><th className="p-3">Kelompok</th><th className="p-3">Judul</th><th className="p-3">MK</th><th className="p-3">Ketua</th><th className="p-3">Ref</th><th className="p-3">Status</th><th className="p-3">Aksi</th></tr></thead><tbody>{filtered.map((x:any)=><tr key={x.r.id} className="border-t"><td className="p-3">{x.g.name}</td><td className="p-3">{x.g.title}</td><td className="p-3">{x.c.name}</td><td className="p-3">{x.g.leaderName}</td><td className="p-3">{x.r.referenceCode}</td><td className="p-3">{x.r.status}</td><td className="p-3"><Link href={`/dashboard/requests/${x.r.id}`} className="text-blue-700 font-semibold">Detail</Link></td></tr>)}</tbody></table>{filtered.length===0&&<p className="p-6 text-center text-slate-500">Tidak ada pengajuan.</p>}</div></div>;
}
