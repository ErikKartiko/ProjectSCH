"use client";
import { useEffect, useState } from "react";
import { MasterCrud } from "@/components/Crud";
export default function Page(){
  const [prodis, setProdis] = useState<any[]>([]); const [lects, setLects] = useState<any[]>([]);
  useEffect(()=>{ fetch("/api/admin/master?type=study-programs").then(r=>r.json()).then(d=>setProdis(d.map((f:any)=>({value:f.id,label:f.name})))); fetch("/api/admin/master?type=lecturers").then(r=>r.json()).then(d=>setLects(d.filter((x:any)=>x.role==="lecturer").map((f:any)=>({value:f.id,label:f.name})))); },[]);
  return <MasterCrud type="courses" title="Mata Kuliah" fields={[{key:"code",label:"Kode MK"},{key:"name",label:"Nama MK"},{key:"sks",label:"SKS",type:"number"},{key:"defaultDuration",label:"Durasi Default (mnt)",type:"number"},{key:"bufferMinutes",label:"Buffer (mnt)",type:"number"},{key:"studyProgramId",label:"Prodi",options:prodis},{key:"lecturerId",label:"Dosen Pengampu",options:lects}]} />;
}
