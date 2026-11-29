import { db, pool } from "@/db";
import { users, faculties, studyPrograms, academicPeriods, courses, assessmentSessions, submissionLinks, projectGroups, groupMembers, scheduleRequests, scheduleOptions, confirmedSchedules, lecturerAvailability } from "@/db/schema";
import bcrypt from "bcryptjs";
import crypto from "crypto";
function hash(t:string){ return crypto.createHash("sha256").update(t).digest("hex"); }
async function main(){
  const adminHash = await bcrypt.hash("Admin123!", 10);
  const dosenHash = await bcrypt.hash("Dosen123!", 10);
  const [admin] = await db.insert(users).values({ email:"admin@demo.ac.id", passwordHash:adminHash, name:"Super Administrator", role:"admin" }).onConflictDoNothing().returning();
  const [dosenA] = await db.insert(users).values({ email:"dosen.a@demo.ac.id", passwordHash:dosenHash, name:"Dosen A — Dr. Andi Pratama", role:"lecturer", nidn:"0412345678" }).onConflictDoNothing().returning();
  const [dosenB] = await db.insert(users).values({ email:"dosen.b@demo.ac.id", passwordHash:dosenHash, name:"Dosen B — Dr. Budi Santoso", role:"lecturer", nidn:"0487654321" }).onConflictDoNothing().returning();
  // resolve ids (in case already existed)
  const allUsers = await db.select().from(users);
  const adminU = allUsers.find(u=>u.email==="admin@demo.ac.id")!;
  const dosenAU = allUsers.find(u=>u.email==="dosen.a@demo.ac.id")!;
  const dosenBU = allUsers.find(u=>u.email==="dosen.b@demo.ac.id")!;

  const [fac] = await db.insert(faculties).values({ name:"Fakultas Ilmu Komputer", code:"FIK" }).onConflictDoNothing().returning();
  const facId = fac?.id || (await db.select().from(faculties))[0].id;
  const prodisData = [{name:"Informatika",code:"IF"},{name:"Sistem Informasi",code:"SI"},{name:"Teknologi Informasi",code:"TI"}];
  const prodiIds: string[] = [];
  for (const p of prodisData){ const [r]=await db.insert(studyPrograms).values({ name:p.name, code:p.code, facultyId:facId }).onConflictDoNothing().returning(); prodiIds.push(r?.id || (await db.select().from(studyPrograms))[0].id); }
  const allProdi = await db.select().from(studyPrograms);
  const ifId = allProdi.find(p=>p.code==="IF")!.id;

  await db.insert(academicPeriods).values({ name:"Ganjil 2026/2027", semester:"Ganjil", isActive:true }).onConflictDoNothing();

  const courseData = [
    { code:"IF2201", name:"Pemrograman Berorientasi Objek", lecturerId:dosenAU.id, defaultDuration:20, bufferMinutes:5 },
    { code:"IF2202", name:"Interaksi Manusia dan Komputer", lecturerId:dosenAU.id, defaultDuration:20, bufferMinutes:5 },
    { code:"IF3301", name:"Sistem Informasi Geografis", lecturerId:dosenBU.id, defaultDuration:25, bufferMinutes:5 },
    { code:"IF3302", name:"Geoinformatika", lecturerId:dosenBU.id, defaultDuration:25, bufferMinutes:5 },
  ];
  const courseIds: Record<string,string> = {};
  for (const cd of courseData){ const [r]=await db.insert(courses).values({ ...cd, studyProgramId:ifId, sks:3 }).onConflictDoNothing().returning(); if(r) courseIds[cd.code]=r.id; }
  const allCourses = await db.select().from(courses);
  const pbo = allCourses.find(c=>c.code==="IF2201")!;

  // Session open for submission
  const now = new Date();
  const examDate = new Date(now.getTime() + 14*24*3600*1000); examDate.setHours(9,0,0,0);
  const examDate2 = new Date(now.getTime() + 15*24*3600*1000); examDate2.setHours(13,0,0,0);
  // create session if not exists by checking name
  const existingSess = await db.select().from(assessmentSessions);
  let sessionId: string;
  if (existingSess.length===0){
    const [s]=await db.insert(assessmentSessions).values({ courseId:pbo.id, lecturerId:dosenAU.id, name:"Ujian Project Akhir Semester", description:"Presentasi & demo aplikasi project akhir semester. Durasi 20 menit + buffer 5 menit.", submissionStart:new Date(now.getTime()-86400000), submissionEnd:new Date(now.getTime()+10*86400000), examStart:examDate, examEnd:new Date(now.getTime()+20*86400000), defaultDuration:20, bufferMinutes:5, maxGroups:30, location:"Ruang 3.1, Gedung FIK", status:"open" }).returning();
    sessionId=s.id;
    const token = crypto.randomBytes(24).toString("hex");
    await db.insert(submissionLinks).values({ sessionId, token });
    console.log("Submission link: /submit/"+token);
    // demo group + request + confirmed schedule
    const [g]=await db.insert(projectGroups).values({ sessionId, name:"Kelompok Demo 1", title:"Sistem Informasi Akademik Berbasis Web", description:"Demo project", leaderName:"Mahasiswa Demo", leaderEmail:"mahasiswa.demo@example.com", leaderPhone:"081234567890" }).returning();
    await db.insert(groupMembers).values([{groupId:g.id,nim:"2201010001",name:"Mahasiswa Demo",isLeader:true},{groupId:g.id,nim:"2201010002",name:"Anggota Demo",isLeader:false}]);
    const tracking = crypto.randomBytes(16).toString("hex");
    const [req]=await db.insert(scheduleRequests).values({ groupId:g.id, sessionId, referenceCode:"PS-DEMO001", trackingTokenHash:hash(tracking), status:"approved" }).returning();
    await db.insert(scheduleOptions).values([{requestId:req.id,startAt:examDate},{requestId:req.id,startAt:examDate2}]);
    await db.insert(confirmedSchedules).values({ requestId:req.id, groupId:g.id, sessionId, lecturerId:dosenAU.id, startAt:examDate, endAt:new Date(examDate.getTime()+20*60000), bufferMinutes:5, status:"confirmed" });
    console.log("Demo tracking: PS-DEMO001 / "+tracking);
    await db.insert(lecturerAvailability).values({ lecturerId:dosenAU.id, title:"Rapat Fakultas", type:"meeting", startAt:new Date(examDate.getTime()+2*3600000), endAt:new Date(examDate.getTime()+3*3600000), description:"Rapat koordinasi" });
  } else { sessionId = existingSess[0].id; }
  console.log("Seed selesai. Admin: admin@demo.ac.id/Admin123! Dosen: dosen.a@demo.ac.id/Dosen123!");
  await pool.end();
}
main().catch(e=>{ console.error(e); process.exit(1); });
