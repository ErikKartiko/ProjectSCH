"use client";
import { MasterCrud } from "@/components/Crud";
export default function Page(){ return <MasterCrud type="academic-periods" title="Tahun Akademik & Semester" fields={[{key:"name",label:"Nama (cth Ganjil 2026/2027)"},{key:"semester",label:"Semester"},{key:"startDate",label:"Tanggal Mulai",type:"date"},{key:"endDate",label:"Tanggal Selesai",type:"date"}]} />; }
