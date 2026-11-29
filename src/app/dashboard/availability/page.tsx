"use client";
import { useEffect, useState } from "react";
import { fmtDateTime } from "@/lib/format";
export default function Page() {
  const [rows, setRows] = useState<any[]>([]); const [form, setForm] = useState<any>({ type:"busy" }); const [msg, setMsg] = useState("");
  async function load(){ const r=await fetch("/api/lecturer/availability"); setRows(await r.json()); }
  useEffect(()=>{ load(); },[]);
  async function submit(e:React.FormEvent){ e.preventDefault(); const r=await fetch("/api/lecturer/availability",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)}); const d=await r.json(); if(!r.ok){setMsg(d.error);return;} setMsg("Tersimpan"); load(); }
  async function del(id:string){ if(!confirm("Hapus agenda?"))return; await fetch(`/api/lecturer/availability?id=${id}`,{method:"DELETE"}); load(); }
  const inputCls="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"; const labelCls="block text-xs font-semibold text-slate-600 mb-1";
  return <div><h1 className="text-2xl font-extrabold text-[#0f2a5c]">Agenda & Ketersediaan Saya</h1><p className="text-sm text-slate-500">Waktu sibuk akan diperiksa otomatis saat persetujuan jadwal.</p>
  <div className="rounded-2xl border bg-white p-5 mt-5"><form onSubmit={submit} className="grid md:grid-cols-3 gap-3">
    <div><label className={labelCls}>Judul Kegiatan</label><input required className={inputCls} value={form.title||""} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Mengajar / Rapat / Seminar" /></div>
    <div><label className={labelCls}>Jenis</label><select className={inputCls} value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="busy">Sibuk</option><option value="teaching">Mengajar</option><option value="meeting">Rapat</option><option value="seminar">Seminar</option><option value="personal">Pribadi</option></select></div>
    <div><label className={labelCls}>Mulai</label><input required type="datetime-local" className={inputCls} value={form.startAt||""} onChange={e=>setForm({...form,startAt:e.target.value})} /></div>
    <div><label className={labelCls}>Selesai</label><input required type="datetime-local" className={inputCls} value={form.endAt||""} onChange={e=>setForm({...form,endAt:e.target.value})} /></div>
    <div className="md:col-span-2"><label className={labelCls}>Keterangan</label><input className={inputCls} value={form.description||""} onChange={e=>setForm({...form,description:e.target.value})} /></div>
    <div className="flex items-end"><button className="rounded-lg bg-[#0f2a5c] text-white px-4 py-2 text-sm font-semibold">Tambah Agenda</button></div></form>{msg&&<p className="text-sm text-green-700 mt-2">{msg}</p>}</div>
  <div className="grid md:grid-cols-2 gap-3 mt-5">{rows.map((r:any)=><div key={r.id} className="rounded-xl border bg-white p-4"><p className="font-bold">{r.title} <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">{r.type}</span></p><p className="text-sm">{fmtDateTime(r.startAt)} s.d. {fmtDateTime(r.endAt)}</p><p className="text-xs text-slate-500">{r.description}</p><button onClick={()=>del(r.id)} className="text-red-600 text-sm font-semibold mt-2">Hapus</button></div>)}</div></div>;
}
