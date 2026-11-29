"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fmtDateTime } from "@/lib/format";
export default function Page() {
  const id = (useParams().id as string);
  const [data, setData] = useState<any>(null); const [reason, setReason] = useState(""); const [optionId, setOptionId] = useState(""); const [customStart, setCustomStart] = useState(""); const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  async function load(){ const r=await fetch(`/api/lecturer/requests/detail?id=${id}`); const d=await r.json(); setData(d); }
  useEffect(()=>{ load(); },[]);
  async function act(action:string, extra:any={}){ setErr(""); setMsg(""); const r=await fetch("/api/lecturer/requests",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requestId:id,action,reason,optionId,customStart,...extra})}); const d=await r.json(); if(!r.ok){setErr(d.error+(d.conflicts?": "+d.conflicts.join("; "):""));return;} setMsg(d.message||"Berhasil"); load(); }
  if(!data) return <p>Memuat...</p>;
  if(data.error) return <p className="text-red-600">{data.error}</p>;
  const inputCls="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
  return <div><a href="/dashboard/requests" className="text-sm text-blue-700 font-semibold">← Pengajuan</a><h1 className="text-2xl font-extrabold text-[#0f2a5c] mt-2">{data.group.name} — {data.group.title}</h1>
  <div className="grid lg:grid-cols-2 gap-4 mt-5">
    <div className="rounded-2xl border bg-white p-5 text-sm space-y-1"><p><b>Status:</b> {data.request.status} • <b>Ref:</b> {data.request.referenceCode}</p><p><b>MK:</b> {data.course.name} • <b>Sesi:</b> {data.session.name}</p><p><b>Ketua:</b> {data.group.leaderName} ({data.group.leaderEmail}, {data.group.leaderPhone})</p><p><b>Anggota:</b> {data.members.map((m:any)=>`${m.name} (${m.nim})`).join(", ")}</p><p><b>Durasi efektif:</b> {data.duration} menit • Buffer {data.buffer} menit</p>{data.request.lecturerNote&&<p><b>Catatan:</b> {data.request.lecturerNote}</p>}
    <h3 className="font-bold mt-4">Alternatif Waktu</h3>{data.options.map((o:any)=><label key={o.id} className="flex gap-2 items-center border rounded-lg p-3 mt-2"><input type="radio" name="opt" checked={optionId===o.id} onChange={()=>setOptionId(o.id)} /> {fmtDateTime(o.startAt)}</label>)}
    {data.confirmed?.length>0&&<div className="mt-4 bg-green-50 p-3 rounded-lg"><b>Jadwal Terkonfirmasi:</b>{data.confirmed.map((c:any)=><p key={c.id}>{fmtDateTime(c.startAt)} s.d. {fmtDateTime(c.endAt)} ({c.status})</p>)}</div>}
    {data.changes?.length>0&&<div className="mt-4"><b>Permintaan Perubahan:</b>{data.changes.map((c:any)=><div key={c.id} className="border rounded-lg p-3 mt-2 text-sm">{c.type} — {c.status} — {c.reason} {c.proposedStart&&`• ${fmtDateTime(c.proposedStart)}`}
      <div className="flex gap-2 mt-2">{c.type==="cancel"&&c.status==="pending"&&<button onClick={()=>act("cancel_approve",{changeId:c.id})} className="bg-red-600 text-white px-3 py-1 rounded-lg text-xs">Setujui Pembatalan</button>}{c.type==="reschedule"&&c.status==="pending"&&<button onClick={()=>act("approve",{customStart:c.proposedStart,changeId:c.id})} className="bg-green-600 text-white px-3 py-1 rounded-lg text-xs">Setujui Reschedule</button>}<button onClick={()=>act("reject",{changeId:c.id})} className="border px-3 py-1 rounded-lg text-xs">Tolak Perubahan</button></div></div>)}</div>}
    </div>
    <div className="rounded-2xl border bg-white p-5"><h3 className="font-bold">Keputusan Dosen</h3>
      <label className="block text-xs font-semibold mt-4 mb-1">Alasan / Catatan</label><textarea className={inputCls} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Wajib untuk Reject / Revision" />
      <label className="block text-xs font-semibold mt-3 mb-1">Waktu Tawaran Baru (untuk Offer / custom approve)</label><input type="datetime-local" className={inputCls} value={customStart} onChange={e=>setCustomStart(e.target.value)} />
      <div className="grid grid-cols-2 gap-2 mt-4">
        <button onClick={()=>act("approve")} className="rounded-lg bg-green-600 text-white py-2 text-sm font-semibold">Approve Alternatif</button>
        <button onClick={()=>act("reject")} className="rounded-lg bg-red-600 text-white py-2 text-sm font-semibold">Reject</button>
        <button onClick={()=>act("revision")} className="rounded-lg bg-purple-600 text-white py-2 text-sm font-semibold">Request Revision</button>
        <button onClick={()=>act("offer")} className="rounded-lg bg-blue-600 text-white py-2 text-sm font-semibold">Offer Waktu Baru</button>
        <button onClick={()=>act("complete")} className="rounded-lg bg-slate-800 text-white py-2 text-sm font-semibold col-span-2">Tandai Selesai</button>
      </div>
      {msg&&<p className="text-green-700 text-sm mt-3">{msg}</p>}{err&&<p className="text-red-700 text-sm mt-3 bg-red-50 p-3 rounded-lg">{err}</p>}
      <p className="text-xs text-slate-500 mt-4">Sistem memeriksa benturan dengan jadwal terkonfirmasi (termasuk buffer) dan agenda sibuk Anda sebelum menyetujui.</p>
    </div></div></div>;
}
