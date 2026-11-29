"use client";
import { MasterCrud } from "@/components/Crud";
export default function Page(){ return <MasterCrud type="faculties" title="Fakultas" fields={[{key:"name",label:"Nama Fakultas"},{key:"code",label:"Kode"}]} />; }
