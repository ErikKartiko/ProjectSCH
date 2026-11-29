"use client";
import { MasterCrud } from "@/components/Crud";
export default function Page(){ return <div><p className="text-sm text-slate-500 mb-3">Buat akun dosen dengan password awal (wajib diganti). Kolom password hanya diisi saat tambah / ganti password.</p><MasterCrud type="lecturers" title="Dosen" fields={[{key:"name",label:"Nama"},{key:"email",label:"Email",type:"email"},{key:"nidn",label:"NIDN"},{key:"password",label:"Password",type:"password"}]} /></div>; }
