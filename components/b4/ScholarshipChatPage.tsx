"use client";
import Link from "next/link";
import {useUser} from "@/context/UserContext";
import ScholarshipChatApi from "./ScholarshipChatApi";
import B4Shell from "./B4Shell";
export default function ScholarshipChatPage({recommendationId,scholarshipId,targetLevel,invalidContext}:{recommendationId?:string;scholarshipId?:number;targetLevel?:string;invalidContext?:boolean}){
 const {authStatus,currentUser,authMessage}=useUser();
 if(invalidContext)return <B4Shell student showDemoProfile={false} title="Informasi Beasiswa" description="Pilih program dari katalog beasiswa." dataNote=""><p role="alert">Beasiswa yang dipilih tidak ditemukan. Kembali ke katalog untuk memilih program lain.</p><Link href="/siswa/rekomendasi-beasiswa">Kembali ke Katalog</Link></B4Shell>;
 if(authStatus==="authenticated"&&currentUser.role==="siswa")return <ScholarshipChatApi key={currentUser.id+":"+(scholarshipId??recommendationId??"")} recommendationId={scholarshipId?String(scholarshipId):recommendationId} targetLevel={targetLevel}/>;
 const message=authStatus==="loading"?"Sedang memeriksa akunmu…":authStatus==="anonymous"?"Masuk dengan akun siswa untuk bertanya tentang beasiswa.":authStatus==="unavailable"?authMessage:"Fitur tanya beasiswa tersedia untuk akun siswa.";
 return <B4Shell student showDemoProfile={false} title="AI Beasiswa" description="Tanyakan informasi program dan rekomendasi beasiswa." dataNote=""><div className="bc4-empty"><p role={authStatus==="unavailable"||authStatus==="authenticated"?"alert":"status"}>{message}</p>{authStatus==="anonymous"&&<Link className="bc4-button" href="/login">Masuk</Link>}</div></B4Shell>;
}
