"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export default function Page() {
  const [rows, setRows] = useState<any[]>([]); const [courses, setCourses] = useState<any[]>([]); const [form, setForm] = useState<any>({ status:"draft" }); const [msg, setMsg] = useState(""); const [link, setLink] = useState("");
  async function load(){ const r=await fetch("/api/lecturer/sessions"); setRows(await r.json()); const c=await fetch("/api/lecturer/courses"); setCourses(await c.json()); }
  useEffect(()=>{ load(); },[]);
  async function submit(e:React.FormEvent){ e.preventDefault(); const r=await fetch("/api/lecturer/sessions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)}); const d=await r.json(); if(!r.ok){setMsg(d.error);return;} setMsg("Sesi dibuat"); setLink(`${window.location.origin}/submit/${d.token}`); load(); }
  async function patch(id:string, status:string){ await fetch("/api/lecturer/sessions",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,status})}); load(); }
  async function del(id:string){ if(!confirm("Hapus sesi?"))return; await fetch(`/api/lecturer/sessions?id=${id}`,{method:"DELETE"}); load(); }
  const inputCls="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"; const labelCls="block text-xs font-semibold text-slate-600 mb-1";
  return <div><h1 className="text-2xl font-extrabold text-[#0f2a5c]">Sesi Ujian Project</h1>
  <div className="rounded-2xl border bg-white p-5 mt-5"><form onSubmit={submit} className="grid md:grid-cols-3 gap-3">
    <div><label className={labelCls}>Mata Kuliah</label><select required className={inputCls} value={form.courseId||""} onChange={e=>setForm({...form,courseId:e.target.value})}><option value="">—</option>{courses.map((c:any)=><option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}</select></div>
    <div><label className={labelCls}>Nama Sesi</label><input required className={inputCls} value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Ujian Project Akhir Semester" /></div>
    <div><label className={labelCls}>Status</label><select className={inputCls} value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="draft">Draft</option><option value="open">Open</option><option value="closed">Closed</option><option value="completed">Completed</option></select></div>
    <div><label className={labelCls}>Mulai Pengajuan</label><input type="datetime-local" className={inputCls} value={form.submissionStart||""} onChange={e=>setForm({...form,submissionStart:e.target.value})} /></div>
    <div><label className={labelCls}>Batas Pengajuan</label><input type="datetime-local" className={inputCls} value={form.submissionEnd||""} onChange={e=>setForm({...form,submissionEnd:e.target.value})} /></div>
    <div><label className={labelCls}>Mulai Ujian</label><input type="datetime-local" className={inputCls} value={form.examStart||""} onChange={e=>setForm({...form,examStart:e.target.value})} /></div>
    <div><label className={labelCls}>Selesai Ujian</label><input type="datetime-local" className={inputCls} value={form.examEnd||""} onChange={e=>setForm({...form,examEnd:e.target.value})} /></div>
    <div><label className={labelCls}>Durasi (mnt, kosong=ikut MK)</label><input type="number" className={inputCls} value={form.defaultDuration||""} onChange={e=>setForm({...form,defaultDuration:e.target.value})} /></div>
    <div><label className={labelCls}>Buffer (mnt)</label><input type="number" className={inputCls} value={form.bufferMinutes??5} onChange={e=>setForm({...form,bufferMinutes:e.target.value})} /></div>
    <div><label className={labelCls}>Maks Kelompok</label><input type="number" className={inputCls} value={form.maxGroups||30} onChange={e=>setForm({...form,maxGroups:e.target.value})} /></div>
    <div><label className={labelCls}>Lokasi</label><input className={inputCls} value={form.location||""} onChange={e=>setForm({...form,location:e.target.value})} /></div>
    <div><label className={labelCls}>Link Meeting</label><input className={inputCls} value={form.meetingLink||""} onChange={e=>setForm({...form,meetingLink:e.target.value})} /></div>
    <div className="md:col-span-3"><label className={labelCls}>Deskripsi</label><textarea className={inputCls} value={form.description||""} onChange={e=>setForm({...form,description:e.target.value})} /></div>
    <div className="flex items-end"><button className="rounded-lg bg-[#0f2a5c] text-white px-4 py-2 text-sm font-semibold">Buat Sesi + Tautan</button></div></form>
    {msg&&<p className="text-sm text-green-700 mt-2">{msg}</p>}{link&&<p className="text-sm mt-2 break-all">Tautan Pengajuan: <a className="text-blue-700 underline" href={link}>{link}</a></p>}</div>
  <div className="grid md:grid-cols-2 gap-4 mt-5">{rows.map((r:any)=><div key={r.s.id} className="rounded-2xl border bg-white p-5"><div className="flex justify-between"><h3 className="font-bold">{r.s.name}</h3><span className="text-xs bg-blue-100 px-2 py-1 rounded-full">{r.s.status}</span></div><p className="text-sm text-slate-600">{r.c.name}</p><p className="text-xs text-slate-500 mt-1">Durasi: {r.s.defaultDuration||r.c.defaultDuration} mnt • Buffer {r.s.bufferMinutes} • Maks {r.s.maxGroups} • {r.s.location||""}</p>
    <div className="flex flex-wrap gap-2 mt-4"><Link href={`/dashboard/sessions/${r.s.id}`} className="text-sm text-blue-700 font-semibold">Detail & Tautan</Link>
    {["draft","open","closed","completed"].map(st=><button key={st} onClick={()=>patch(r.s.id,st)} className="text-xs border rounded-full px-2 py-1">{st}</button>)}
    <button onClick={()=>del(r.s.id)} className="text-xs text-red-600">Hapus</button></div></div>)}</div></div>;
}
