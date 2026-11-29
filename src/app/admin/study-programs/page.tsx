"use client";
import { useEffect, useState } from "react";
import { MasterCrud } from "@/components/Crud";
export default function Page(){
  const [facs, setFacs] = useState<any[]>([]);
  useEffect(()=>{ fetch("/api/admin/master?type=faculties").then(r=>r.json()).then(d=>setFacs(d.map((f:any)=>({value:f.id,label:f.name})))); },[]);
  return <MasterCrud type="study-programs" title="Program Studi" fields={[{key:"name",label:"Nama Prodi"},{key:"code",label:"Kode"},{key:"facultyId",label:"Fakultas",options:facs}]} />;
}
