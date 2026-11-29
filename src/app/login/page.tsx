"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { inputCls, labelCls, btnPrimary, Card } from "@/components/ui";
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setErr("");
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setErr(data.error || "Gagal login"); return; }
    router.push(data.redirect || "/dashboard"); router.refresh();
  }
  return (
    <main className="min-h-screen grid place-items-center px-4 py-10 bg-gradient-to-br from-[#0f2a5c] to-blue-800">
      <Card className="w-full max-w-md p-8">
        <h1 className="text-2xl font-extrabold text-[#0f2a5c]">Project Scheduler</h1>
        <p className="text-sm text-slate-500 mt-1">Masuk untuk dosen & administrator</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><label className={labelCls}>Email</label><input className={inputCls} type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="dosen@univ.ac.id" /></div>
          <div><label className={labelCls}>Password</label><input className={inputCls} type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></div>
          {err && <p className="rounded-lg bg-red-50 text-red-700 text-sm p-3">{err}</p>}
          <button disabled={loading} className={`${btnPrimary} w-full justify-center`}>{loading ? "Memproses..." : "Masuk"}</button>
        </form>
        <div className="mt-6 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 space-y-1">
          <p className="font-semibold">Akun Demo (ganti password sebelum production):</p>
          <p>Admin: <b>admin@demo.ac.id</b> / Admin123!</p>
          <p>Dosen: <b>dosen.a@demo.ac.id</b> / Dosen123!</p>
          <p>Dosen B: <b>dosen.b@demo.ac.id</b> / Dosen123!</p>
        </div>
        <p className="mt-4 text-center text-sm"><a href="/" className="text-blue-700 font-semibold">← Kembali ke Beranda</a></p>
      </Card>
    </main>
  );
}
