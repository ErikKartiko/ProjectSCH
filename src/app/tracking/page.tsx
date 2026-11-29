"use client";
import { useEffect, useState } from "react";
import { inputCls, labelCls, btnPrimary, Card, statusBadge } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";
export default function TrackingPage() {
  const [ref, setRef] = useState(""); const [token, setToken] = useState(""); const [data, setData] = useState<any>(null); const [err, setErr] = useState("");
  const [change, setChange] = useState({ type:"reschedule", reason:"", proposedStart:"" }); const [msg, setMsg] = useState("");
  useEffect(()=>{ const q=new URLSearchParams(window.location.search); if(q.get("ref")) setRef(q.get("ref")!); if(q.get("token")) setToken(q.get("token")!); },[]);
  async function load(e?:any){ e?.preventDefault(); setErr(""); const r=await fetch(`/api/public/tracking?ref=${ref}&token=${token}`); const d=await r.json(); if(!r.ok){setErr(d.error);setData(null);return;} setData(d); }
  useEffect(()=>{ if(ref&&token) load(); },[]);
  async function submitChange(e:React.FormEvent){ e.preventDefault(); const r=await fetch("/api/public/tracking",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ref,token,...change})}); const d=await r.json(); if(!r.ok){setErr(d.error);return;} setMsg(d.message); load(); }
  return <main className="max-w-3xl mx-auto px-4 py-10"><a href="/" className="text-sm text-blue-700 font-semibold">← Beranda</a><h1 className="text-3xl font-extrabold text-[#0f2a5c] mt-2">Lacak Pengajuan</h1>
    <Card className="p-6 mt-6"><form onSubmit={load} className="grid md:grid-cols-2 gap-4"><div><label className={labelCls}>Kode Referensi</label><input className={inputCls} value={ref} onChange={e=>setRef(e.target.value)} required placeholder="PS-XXXXXXXX" /></div><div><label className={labelCls}>Token Pelacakan (rahasia)</label><input className={inputCls} value={token} onChange={e=>setToken(e.target.value)} required /></div><button className={`${btnPrimary} md:col-span-2 justify-center`}>Lacak Status</button></form>{err&&<p className="mt-3 rounded-lg bg-red-50 text-red-700 text-sm p-3">{err}</p>}</Card>
    {data && <div className="mt-6 space-y-4">
      <Card className="p-6"><div className="flex justify-between"><h2 className="font-bold text-lg">{data.group.name} — {data.group.title}</h2>{statusBadge(data.request.status)}</div>
      <div className="text-sm mt-3 space-y-1"><p><b>Kode:</b> {data.request.referenceCode} • <b>Tanggal Pengajuan:</b> {fmtDateTime(data.request.createdAt)}</p><p><b>Mata Kuliah:</b> {data.course.name} • <b>Sesi:</b> {data.session.name}</p><p><b>Ketua:</b> {data.group.leaderName} ({data.group.leaderEmail})</p><p><b>Anggota:</b> {data.members.map((m:any)=>`${m.name} (${m.nim})`).join(", ")}</p>{data.request.lecturerNote&&<p><b>Catatan Dosen:</b> {data.request.lecturerNote}</p>}</div>
      <h3 className="font-bold mt-5">Alternatif Waktu</h3><ul className="text-sm list-disc ml-5">{data.options.map((o:any)=><li key={o.id}>{fmtDateTime(o.startAt)}</li>)}</ul>
      {data.confirmed?.length>0 && <div className="mt-4 rounded-xl bg-green-50 p-4"><h3 className="font-bold text-green-800">Jadwal Terkonfirmasi</h3>{data.confirmed.map((c:any)=><p key={c.id} className="text-sm">{fmtDateTime(c.startAt)} s.d. {fmtDateTime(c.endAt)} — {c.status}</p>)}</div>}
      {data.changes?.length>0 && <div className="mt-4"><h3 className="font-bold">Riwayat Permintaan Perubahan</h3>{data.changes.map((c:any)=><p key={c.id} className="text-sm">{c.type} — {c.status} — {c.reason}</p>)}</div>}
      </Card>
      <Card className="p-6"><h3 className="font-bold">Minta Perubahan / Pembatalan</h3><p className="text-xs text-slate-500">Perubahan tidak langsung mengubah jadwal — harus disetujui dosen.</p>
      <form onSubmit={submitChange} className="mt-4 space-y-3"><select className={inputCls} value={change.type} onChange={e=>setChange({...change,type:e.target.value})}><option value="reschedule">Perubahan Jadwal</option><option value="cancel">Pembatalan</option></select>
      {change.type==="reschedule"&&<input type="datetime-local" className={inputCls} value={change.proposedStart} onChange={e=>setChange({...change,proposedStart:e.target.value})} />}
      <textarea className={inputCls} placeholder="Alasan" value={change.reason} onChange={e=>setChange({...change,reason:e.target.value})} required />
      <button className={btnPrimary}>Kirim Permintaan</button>{msg&&<p className="text-green-700 text-sm">{msg}</p>}</form></Card>
    </div>}
  </main>;
}
