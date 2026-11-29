"use client";
import { useEffect, useState } from "react";
export default function Page() {
  const [rows, setRows] = useState<any[]>([]); const [form, setForm] = useState<any>({}); const [msg, setMsg] = useState(""); const [prodis, setProdis] = useState<any[]>([]);
  async function load(){ const r=await fetch("/api/lecturer/courses"); setRows(await r.json()); }
  useEffect(()=>{ load(); fetch("/api/admin/master?type=study-programs").then(r=>r.json()).then(d=>{ if(Array.isArray(d)) setProdis(d); }); },[]);
  async function submit(e:React.FormEvent){ e.preventDefault(); const r=await fetch("/api/lecturer/courses",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)}); const d=await r.json(); if(!r.ok){setMsg(d.error);return;} setMsg("Tersimpan"); setForm({}); load(); }
  async function del(id:string){ if(!confirm("Hapus?"))return; await fetch(`/api/lecturer/courses?id=${id}`,{method:"DELETE"}); load(); }
  const inputCls="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"; const labelCls="block text-xs font-semibold text-slate-600 mb-1";
  return <div><h1 className="text-2xl font-extrabold text-[#0f2a5c]">Mata Kuliah Saya</h1>
  <div className="rounded-2xl border bg-white p-5 mt-5"><form onSubmit={submit} className="grid md:grid-cols-4 gap-3">
    <div><label className={labelCls}>Kode MK</label><input required className={inputCls} value={form.code||""} onChange={e=>setForm({...form,code:e.target.value})} /></div>
    <div><label className={labelCls}>Nama MK</label><input required className={inputCls} value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})} /></div>
    <div><label className={labelCls}>Prodi</label><select className={inputCls} value={form.studyProgramId||""} onChange={e=>setForm({...form,studyProgramId:e.target.value})}><option value="">—</option>{prodis.map((p:any)=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
    <div><label className={labelCls}>SKS</label><input type="number" className={inputCls} value={form.sks||3} onChange={e=>setForm({...form,sks:e.target.value})} /></div>
    <div><label className={labelCls}>Durasi Default (mnt)</label><input type="number" className={inputCls} value={form.defaultDuration||20} onChange={e=>setForm({...form,defaultDuration:e.target.value})} /></div>
    <div><label className={labelCls}>Buffer (mnt)</label><input type="number" className={inputCls} value={form.bufferMinutes??5} onChange={e=>setForm({...form,bufferMinutes:e.target.value})} /></div>
    <div className="flex items-end"><button className="rounded-lg bg-[#0f2a5c] text-white px-4 py-2 text-sm font-semibold">Tambah</button></div></form>{msg&&<p className="text-sm text-green-700 mt-2">{msg}</p>}</div>
  <div className="rounded-2xl border bg-white mt-5 overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 text-left"><tr><th className="p-3">Kode</th><th className="p-3">Nama</th><th className="p-3">SKS</th><th className="p-3">Durasi</th><th className="p-3">Buffer</th><th className="p-3">Aksi</th></tr></thead><tbody>{rows.map((r:any)=><tr key={r.id} className="border-t"><td className="p-3">{r.code}</td><td className="p-3">{r.name}</td><td className="p-3">{r.sks}</td><td className="p-3">{r.defaultDuration} mnt</td><td className="p-3">{r.bufferMinutes} mnt</td><td className="p-3"><button onClick={()=>del(r.id)} className="text-red-600 font-semibold">Hapus</button></td></tr>)}</tbody></table></div></div>;
}
