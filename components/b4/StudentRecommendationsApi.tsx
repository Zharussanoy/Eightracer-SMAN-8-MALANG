"use client";
import StudentRecommendationAlumniReferences from "./StudentRecommendationAlumniReferences";

import Link from "next/link";
import ChatMessageText from "./ChatMessageText";
import {ShieldCheck,Sparkles,CheckCircle2,CircleHelp} from "lucide-react";
import {type StudentRecommendation} from "@/lib/b4-recommendation-data";
import {recommendationEligibility,recommendationCriterionLabel} from "@/lib/b4-recommendations";
import FigmaIcon from "./FigmaIcon";
import B4Shell from "./B4Shell";
import {useStudentRecommendations} from "./useStudentRecommendations";
import {recommendationPeriod} from "@/lib/b4-recommendation-copy";
import RecommendationHighlight from "./RecommendationHighlight";
import { displayTitle } from "@/lib/display-copy";

const known=(v:string|null)=>v??"Belum tercatat";
function Evaluation({item}:{item:StudentRecommendation}){
 return <div>{item.checklist.length?item.checklist.map((c,i)=><div key={i} className={"bc4-evaluation"+(c.status==="terpenuhi"?"":" bc4-pending")}>{c.status==="terpenuhi"?<CheckCircle2 size={30}/>:<CircleHelp size={30}/>}<span><strong>{recommendationCriterionLabel(c.criterion)}</strong>: {c.operator} {known(c.required)} · {({ terpenuhi: "Terpenuhi", belum_terpenuhi: "Belum terpenuhi", belum_diketahui: "Belum diketahui" } as Record<string, string>)[c.status ?? ""] ?? "Belum diketahui"}</span></div>):<p>Rincian kriteria belum tersedia.</p>}</div>;
}
export default function StudentRecommendationsApi(){
 const {result,allowed,retry}=useStudentRecommendations(),items=result?.data??[];
 return <B4Shell student showDemoProfile={false} title="Rekomendasi Beasiswa" description="Lihat program yang sesuai dengan data profil dan kriteria beasiswa yang tercatat." dataNote="">
  {items.length>0&&<><div className="bc4-note"><ShieldCheck size={35}/><div><strong>Rekomendasi Terakhir</strong><p>Program diurutkan berdasarkan kecocokan dengan data profil dan kriteria yang tersedia. Hasil ini bukan jaminan diterima; keputusan akhir ditentukan penyelenggara.</p></div></div><h2 className="bc4-listTitle">Beasiswa yang Bisa Kamu Pertimbangkan</h2></>}
  {!allowed?<p role="alert">Masuk dengan akun siswa untuk melihat rekomendasi beasiswa.</p>:result?.error?<div className="bc4-empty" role="alert"><p>{result.error}</p><button type="button" className="bc4-button" onClick={retry}>Muat Ulang</button></div>:!result?<p role="status">Sedang memuat rekomendasi beasiswa. Silakan tunggu sebentar.</p>:items.length?<div className="bc4-grid3 bc4-resultCards bc4-recommendationCards">{items.map(item=>
   <article className="bc4-panel bc4-scholarCard" key={item.key}><div className="bc4-cardHighlight"><RecommendationHighlight candidate={item}/></div><h3><FigmaIcon name="graduate" size={25}/>{displayTitle(item.name)}</h3>
    <dl className="bc4-metrics bc4-cardFacts"><div><dt>Jenjang</dt><dd>{displayTitle(known(item.level))}</dd></div><div><dt>Tipe Pendanaan</dt><dd>Belum tercatat</dd></div><div className="bc4-cardPeriod"><dt>Periode Pendaftaran</dt><dd title={item.period??undefined}>{recommendationPeriod(item)}</dd></div></dl>
    <div className="bc4-reason"><h4>Alasan Rekomendasi</h4><ChatMessageText text={item.reason??recommendationEligibility(item)}/></div><Link className="bc4-button bc4-cardDetail" href={"/siswa/rekomendasi-beasiswa/"+item.key}>{item.preview?"Lihat Detail Beasiswa":"Lihat Detail Rekomendasi"}</Link>
  </article>)}</div>:<div className="bc4-empty"><h2>{result.state==="needs_update"?"Perbarui Rekomendasimu":"Belum Ada Rekomendasi"}</h2><p>{result.state==="needs_update"?"Data profil atau beasiswa telah berubah. Minta rekomendasi baru agar hasil memakai informasi terbaru.":"Mulai percakapan dengan Eightracer AI untuk menanyakan beasiswa atau meminta rekomendasi berdasarkan data profilmu."}</p><Link className="bc4-button bc4-primary" href="/siswa/rekomendasi-beasiswa/chat">Tanya Eightracer AI</Link></div>}
  {items.length>0&&<div className="bc4-note" style={{marginTop:24}}><Sparkles size={36}/><div><strong>Ingin Bertanya Lagi?</strong><p>Tanyakan persyaratan atau langkah pendaftaran beasiswa.</p></div><Link href="/siswa/rekomendasi-beasiswa/chat" className="bc4-button bc4-primary">Tanya Eightracer AI</Link></div>}
 </B4Shell>;
}
export function StudentRecommendationDetailApi({id}:{id:string}){
 const {result,allowed,retry}=useStudentRecommendations(),item=result?.data?.find(v=>v.key===id);
 return <B4Shell student showDemoProfile={false} title="Detail Rekomendasi Beasiswa" description="Lihat hasil penilaian kriteria dan alasan program ini direkomendasikan." parent={{label:"Rekomendasi Beasiswa",href:"/siswa/rekomendasi-beasiswa"}} dataNote="">
  {!allowed?<p role="alert">Halaman ini tersedia untuk akun siswa.</p>:result?.error?<div className="bc4-empty" role="alert"><p>{result.error}</p><button type="button" className="bc4-button" onClick={retry}>Coba Lagi</button></div>:!result?<p role="status">Memuat detail rekomendasi beasiswa. Tunggu sebentar.</p>:!item?<div className="bc4-empty">Belum ada hasil untuk beasiswa ini. Minta rekomendasi melalui Eightracer AI terlebih dahulu. <Link href="/siswa/rekomendasi-beasiswa">Kembali ke rekomendasi</Link></div>:<>
   <section className="bc4-panel bc4-recommendationHeader bc4-studentRecResultHeader"><FigmaIcon name="graduate" size={45}/><div><RecommendationHighlight candidate={item}/><h2>{displayTitle(item.name)}</h2><p>{displayTitle(known(item.provider))} · {displayTitle(known(item.level))}</p></div><div className="bc4-score"><span>Skor Kecocokan</span><strong>{item.complete&&item.score!==null?item.score+"/100":"Belum dapat dinilai"}</strong></div></section>
   <div className="bc4-detailRecStack bc4-studentRecDetailGrid">
    <aside className="bc4-panel"><h2>Informasi Beasiswa</h2><dl className="bc4-facts">{[["Penyelenggara",known(item.provider)],["Jenjang",known(item.level)],["Tipe Pendanaan","Belum tercatat"],["Periode Pendaftaran",recommendationPeriod(item)],["Waktu yang Disarankan",item.timing??"Belum tercatat"]].map(([label,value])=><div key={label}><dt>{displayTitle(label)}</dt><dd>{displayTitle(value)}</dd></div>)}</dl></aside>
    <section className="bc4-panel"><h2>Evaluasi Kriteria Siswa</h2><Evaluation item={item}/></section>
    <StudentRecommendationAlumniReferences key={item.scholarshipId} scholarshipId={item.scholarshipId}/>
    <aside className="bc4-aiCta"><h2>Ada Pertanyaan tentang Beasiswa Ini?</h2><p>Tanyakan persyaratan atau cara mendaftar kepada Eightracer AI.</p><Link className="bc4-button" href={"/siswa/rekomendasi-beasiswa/chat?beasiswa="+item.scholarshipId}>Tanya tentang Beasiswa Ini</Link></aside>
   </div>
   <div className="bc4-note" style={{marginTop:28}}><div><h2>{item.preview?"Informasi Katalog":"Alasan Rekomendasi"}</h2><ChatMessageText text={item.reason??recommendationEligibility(item)}/></div></div>
  </>}
 </B4Shell>;
}
