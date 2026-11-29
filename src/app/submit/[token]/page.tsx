"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { inputCls, labelCls, btnPrimary, Card } from "@/components/ui";

export default function SubmitPage() {
  const params = useParams(); const token = params.token as string;
  const [info, setInfo] = useState<any>(null); const [err, setErr] = useState("");
  const [form, setForm] = useState({ groupName:"", title:"", description:"", leaderName:"", leaderEmail:"", leaderPhone:"" });
  const [members, setMembers] = useState([{nim:"",name:"",isLeader:true},{nim:"",name:"",isLeader:false}]);
  const [options, setOptions] = useState(["","",""]);
  const [result, setResult] = useState<any>(null); const [loading, setLoading] = useState(false);

  useEffect(()=>{ fetch(`/api/public/session?token=${token}`).then(r=>r.json()).then(d=>{ if(d.error) setErr(d.error); else setInfo(d); }); },[token]);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setErr("");
    const opts = options.filter(Boolean);
    const res = await fetch("/api/public/submit", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ token, ...form, members: members.filter(m=>m.nim), options: opts }) });
    const data = await res.json(); setLoading(false);
    if (!res.ok) { setErr(data.error + (data.referenceCode?` Kode referensi: ${data.referenceCode}`:"")); return; }
    setResult(data);
  }
  if (result) return <main className="max-w-2xl mx-auto px-4 py-12"><Card className="p-8 text-center"><h1 className="text-2xl font-extrabold text-green-700">Pengajuan Terkirim!</h1><p className="mt-3 text-sm">Simpan kode referensi & token pelacakan berikut. Token ini rahasia — jangan dibagikan.</p><div className="mt-6 rounded-xl bg-slate-50 p-5 text-left space-y-2 text-sm break-all"><p><b>Kode Referensi:</b> {result.referenceCode}</p><p><b>Token Pelacakan:</b> {result.trackingToken}</p><p><b>Durasi Ujian:</b> {result.duration} menit</p><p><b>Link Pelacakan:</b> <a className="text-blue-700 underline" href={result.trackingUrl}>{result.trackingUrl}</a></p></div><a href={`/tracking?ref=${result.referenceCode}&token=${result.trackingToken}`} className={`${btnPrimary} mt-6`}>Lihat Status Pengajuan</a></Card></main>;
  if (err && !info) return <main className="max-w-2xl mx-auto px-4 py-12"><Card className="p-8"><p className="text-red-700 font-semibold">{err}</p><a href="/" className="text-blue-700">← Beranda</a></Card></main>;
  if (!info) return <main className="p-8 text-center">Memuat informasi sesi...</main>;
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <a href="/" className="text-sm text-blue-700 font-semibold">← Beranda</a>
      <Card className="p-6 mt-4 bg-[#0f2a5c] text-white"><p className="text-xs uppercase tracking-widest text-blue-300">Formulir Pengajuan Jadwal</p><h1 className="text-2xl font-extrabold mt-1">{info.session.name}</h1><p className="text-sm text-blue-100 mt-1">{info.course.name} • {info.lecturer.name}</p>
      <div className="grid md:grid-cols-2 gap-2 mt-4 text-xs text-blue-100"><p>Periode Pengajuan: {info.session.submissionStart} – {info.session.submissionEnd}</p><p>Periode Ujian: {info.session.examStart} – {info.session.examEnd}</p><p>Durasi: {info.duration} menit (buffer {info.session.bufferMinutes||5} mnt)</p><p>Lokasi: {info.session.location||"-"}</p></div>
      {info.session.description && <p className="text-sm mt-3">{info.session.description}</p>}
      </Card>
      <form onSubmit={submit} className="mt-6 space-y-6">
        <Card className="p-6"><h2 className="font-bold">Data Kelompok</h2><div className="grid md:grid-cols-2 gap-4 mt-4">
          <div><label className={labelCls}>Nama Kelompok *</label><input required className={inputCls} value={form.groupName} onChange={e=>setForm({...form,groupName:e.target.value})} placeholder="Kelompok 1" /></div>
          <div><label className={labelCls}>Judul Project *</label><input required className={inputCls} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} /></div>
          <div className="md:col-span-2"><label className={labelCls}>Deskripsi Project</label><textarea className={inputCls} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} /></div>
          <div><label className={labelCls}>Nama Ketua *</label><input required className={inputCls} value={form.leaderName} onChange={e=>setForm({...form,leaderName:e.target.value})} /></div>
          <div><label className={labelCls}>Email Ketua *</label><input required type="email" className={inputCls} value={form.leaderEmail} onChange={e=>setForm({...form,leaderEmail:e.target.value})} /></div>
          <div><label className={labelCls}>Telepon Ketua</label><input className={inputCls} value={form.leaderPhone} onChange={e=>setForm({...form,leaderPhone:e.target.value})} /></div>
        </div></Card>
        <Card className="p-6"><h2 className="font-bold">Daftar Anggota (minimal 1, NIM unik)</h2>{members.map((m,i)=>(
          <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2 mt-3"><input className={inputCls} placeholder="NIM" value={m.nim} onChange={e=>{const c=[...members];c[i].nim=e.target.value;setMembers(c)}} required /><input className={inputCls} placeholder="Nama" value={m.name} onChange={e=>{const c=[...members];c[i].name=e.target.value;setMembers(c)}} required /><label className="text-xs flex items-center gap-1"><input type="checkbox" checked={m.isLeader} onChange={e=>{const c=[...members];c[i].isLeader=e.target.checked;setMembers(c)}} /> Ketua</label></div>
        ))}<button type="button" onClick={()=>setMembers([...members,{nim:"",name:"",isLeader:false}])} className="mt-3 text-sm text-blue-700 font-semibold">+ Tambah Anggota</button></Card>
        <Card className="p-6"><h2 className="font-bold">Pilihan Alternatif Waktu (maks. 3)</h2><p className="text-xs text-slate-500 mt-1">Waktu harus di dalam periode pelaksanaan ujian. Jadwal belum tentu disetujui dosen.</p>
        {options.map((o,i)=><div key={i} className="mt-3"><label className={labelCls}>Alternatif {i+1}</label><input type="datetime-local" className={inputCls} value={o} onChange={e=>{const c=[...options];c[i]=e.target.value;setOptions(c)}} required={i===0} /></div>)}
        </Card>
        {err && <p className="rounded-lg bg-red-50 text-red-700 text-sm p-3">{err}</p>}
        <button disabled={loading} className={`${btnPrimary} w-full justify-center py-3`}>{loading?"Mengirim...":"Kirim Pengajuan Jadwal"}</button>
      </form>
    </main>
  );
}
