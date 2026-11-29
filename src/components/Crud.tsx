"use client";
import { useEffect, useState } from "react";
import { inputCls, labelCls, btnPrimary, btnDanger, Card } from "./ui";

export function MasterCrud({ type, title, fields, api = "/api/admin/master" }: { type: string; title: string; fields: { key: string; label: string; type?: string; options?: any[] }[]; api?: string }) {
  const [rows, setRows] = useState<any[]>([]); const [form, setForm] = useState<any>({}); const [editing, setEditing] = useState<any>(null); const [msg, setMsg] = useState("");
  async function load() { const r = await fetch(`${api}?type=${type}`); setRows(await r.json()); }
  useEffect(()=>{ load(); },[]);
  async function submit(e: React.FormEvent) { e.preventDefault(); const payload = { type, ...form, ...(editing?{id:editing.id}:{}) }; const res = await fetch(api, { method: editing?"PATCH":"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(payload) }); const d = await res.json(); if(!res.ok){setMsg(d.error||"Gagal");return;} setMsg("Tersimpan"); setForm({}); setEditing(null); load(); }
  async function del(id: string) { if(!confirm("Hapus data ini?")) return; await fetch(`${api}?type=${type}&id=${id}`, {method:"DELETE"}); load(); }
  return <div><h1 className="text-2xl font-extrabold text-[#0f2a5c]">{title}</h1>
    <Card className="p-5 mt-5"><h2 className="font-bold">{editing?"Edit":"Tambah"} {title}</h2>
    <form onSubmit={submit} className="grid md:grid-cols-3 gap-3 mt-4">{fields.map(f=>(
      <div key={f.key}><label className={labelCls}>{f.label}</label>{f.options ? <select className={inputCls} value={form[f.key]||""} onChange={e=>setForm({...form,[f.key]:e.target.value})}><option value="">—</option>{f.options.map((o:any)=><option key={o.value} value={o.value}>{o.label}</option>)}</select> : <input className={inputCls} type={f.type||"text"} value={form[f.key]||""} onChange={e=>setForm({...form,[f.key]:e.target.value})} />}
      </div>))}<div className="flex items-end gap-2"><button className={btnPrimary}>{editing?"Simpan":"Tambah"}</button>{editing&&<button type="button" onClick={()=>{setEditing(null);setForm({})}} className="text-sm">Batal</button>}</div></form>
    {msg&&<p className="text-sm text-green-700 mt-2">{msg}</p>}</Card>
    <Card className="mt-5 overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 text-left"><tr>{fields.map(f=><th key={f.key} className="p-3">{f.label}</th>)}<th className="p-3">Aksi</th></tr></thead><tbody>{rows.map((r:any)=><tr key={r.id} className="border-t">{fields.map(f=><td key={f.key} className="p-3">{String(r[f.key]??"-")}</td>)}<td className="p-3"><button onClick={()=>{setEditing(r);setForm(r)}} className="text-blue-700 font-semibold mr-3">Edit</button><button onClick={()=>del(r.id)} className="text-red-600 font-semibold">Hapus</button></td></tr>)}</tbody></table>{rows.length===0&&<p className="p-6 text-center text-slate-500">Belum ada data.</p>}</Card></div>;
}
