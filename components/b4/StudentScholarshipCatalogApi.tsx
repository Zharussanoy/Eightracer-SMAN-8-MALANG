"use client";
import ChatMessageText, { capitalizeDisplayText } from "./ChatMessageText";
import {useState} from "react";
import Link from "next/link";
import {Sparkles} from "lucide-react";
import type {GeneralScholarship,GeneralScholarshipPage} from "@/lib/b4-general-scholarships";
import {recommendationPeriod} from "@/lib/b4-recommendation-copy";
import {displayTitle} from "@/lib/display-copy";
import FigmaIcon from "./FigmaIcon";
import B4Shell,{Avatar} from "./B4Shell";
import NumberPagination from "./NumberPagination";
import {useStudentScholarshipCatalog} from "./useStudentScholarshipCatalog";

const known=(value:string|null|undefined)=>value?.trim()||"Belum dicatat";
const duration=(p:GeneralScholarship)=>p.duration!=null?new Intl.NumberFormat("id-ID").format(p.duration)+" "+known(p.durationUnit):"Belum dicatat";
function previewDescription(description:string|null|undefined){
 if(!description)return "Ringkasan program belum dicatat. Buka detail untuk melihat informasi yang tersedia.";
 if(description.length<=220)return description;
 const preview=description.slice(0,217),wordBoundary=preview.lastIndexOf(" ");
 return `${preview.slice(0,wordBoundary>160?wordBoundary:217).trimEnd()}…`;
}
function Loading({error,retry,detail=false}:{error?:string;retry:()=>void;detail?:boolean}){return error?<div className="bc4-empty"><p role="alert">{error}</p><button className="bc4-button" onClick={retry}>Muat Ulang</button></div>:<div role="status" aria-live="polite" aria-busy="true"><strong>{detail?"Menyiapkan detail beasiswa":"Memuat katalog beasiswa"}</strong><p>Informasi sedang dimuat. Silakan tunggu sebentar.</p></div>;}
export default function StudentScholarshipCatalogApi(){
 const [page,setPage]=useState(1),catalog=useStudentScholarshipCatalog<GeneralScholarshipPage>("/api/b4/student-scholarships?page="+page);

 return <B4Shell student showDemoProfile={false} title="Rekomendasi Beasiswa" description="Kenali pilihan beasiswa dan tanyakan peluang yang sesuai untukmu kepada Eightracer AI." dataNote="">
 <div className="bc4-catalogIntro"><div><h2 className="bc4-listTitle">Katalog Beasiswa</h2><p>{catalog.data?`${catalog.data.total} program beasiswa tersedia.`:"Jelajahi program, persyaratan, dan penerima beasiswa dari data sekolah."}</p></div></div>
  {!catalog.data?<Loading error={catalog.error} retry={catalog.retry}/>:catalog.data.data.length?<>
   <div className="bc4-grid3 bc4-resultCards bc4-recommendationCards bc4-catalogCards">{catalog.data.data.map(program=><article className="bc4-panel bc4-scholarCard" key={program.id}>
    <h3><FigmaIcon name="graduate" size={25}/>{displayTitle(program.name)}</h3>
    <dl className="bc4-metrics bc4-cardFacts"><div><dt>Jenjang</dt><dd>{displayTitle(program.level)}</dd></div><div><dt>Durasi</dt><dd>{duration(program)}</dd></div><div className="bc4-cardPeriod"><dt>Periode Pendaftaran</dt><dd>{recommendationPeriod(program)}</dd></div></dl>
    <div className="bc4-reason"><h4>Ringkasan Program</h4><p className="bc4-catalogSummaryText">{previewDescription(program.description)}</p></div>
    <Link className="bc4-button bc4-cardDetail" href={"/siswa/rekomendasi-beasiswa/catalog-"+program.id}>Lihat Detail Beasiswa</Link>
   </article>)}</div>
   {catalog.data.lastPage>1&&<div className="bc4-catalogPagination"><NumberPagination current={catalog.data.currentPage} last={catalog.data.lastPage} onChange={setPage} label="Halaman katalog beasiswa"/></div>}
  </>:<div className="bc4-empty"><h3>Belum ada beasiswa di katalog</h3><p>Informasi beasiswa belum tersedia. Coba lagi nanti atau tanyakan kepada Guru BK.</p></div>}
  <div className="bc4-note" style={{marginTop:24}}><Sparkles size={32}/><div><strong>Butuh Bantuan Memilih Beasiswa?</strong><p>Tanyakan informasi program atau minta rekomendasi berdasarkan data profil yang tersedia.</p></div><Link className="bc4-button bc4-primary" href="/siswa/rekomendasi-beasiswa/chat">Tanya Eightracer AI</Link></div>
 </B4Shell>;
}
export function StudentScholarshipDetailApi({id}:{id:number}){
 const catalog=useStudentScholarshipCatalog<{data:GeneralScholarship}>("/api/b4/student-scholarships/"+id),program=catalog.data?.data;
 return <B4Shell student showDemoProfile={false} title="Detail Beasiswa" description="Lihat informasi program, persyaratan, dan penerima yang tercatat di sekolah." parent={{label:"Pilihan Beasiswa",href:"/siswa/rekomendasi-beasiswa"}} dataNote="">
  {!program?<Loading detail error={catalog.error} retry={catalog.retry}/>:<>
   <section className="bc4-panel bc4-recommendationHeader bc4-scholarshipDetailHeader"><FigmaIcon name="graduate" size={40}/><div><h2>{displayTitle(program.name)}</h2><p>{displayTitle(known(program.provider))} · {displayTitle(program.level)}</p></div></section>
   <div className="bc4-detailRecGrid bc4-generalDetail"><div>
    <section className="bc4-panel"><h2>Tentang Beasiswa</h2><ChatMessageText text={program.description??"Informasi tentang program ini belum dicatat."}/><div className="bc4-scholarshipCriteria"><h3>Persyaratan Umum</h3>{program.criteria?.length?<ul>{program.criteria.map((c,index)=><li key={index}><strong>{capitalizeDisplayText(c.name)}</strong>{c.required?": "+c.operator+" "+c.required:""}</li>)}</ul>:<p>Persyaratan beasiswa ini belum tercatat di katalog. Periksa informasi terbaru dari penyelenggara sebelum mendaftar.</p>}</div></section>
    <section className="bc4-panel"><h2>Penerima dari SMA 8</h2>{program.recipients?.data.length?<div className="bc4-recipientList">{program.recipients.data.map(alumni=><article className="bc4-yellowCard" key={alumni.admissionId}><div className="bc4-profile" style={{padding:0,border:0}}><Avatar name={alumni.name} small example={false}/><div><h3>{displayTitle(alumni.name)}</h3><p>{displayTitle(known(alumni.university))} · {displayTitle(known(alumni.program))}</p>{alumni.cohort&&<p>Lulus SMA {alumni.cohort}</p>}</div></div><Link className="bc4-button" href={"/siswa/jejak-alumni/"+alumni.admissionId}>Lihat Jejak Alumni</Link></article>)}{program.recipients.total>program.recipients.data.length&&<p>Menampilkan {program.recipients.data.length} dari {program.recipients.total} penerima yang tercatat.</p>}</div>:<p>Belum ada penerima yang tercatat untuk beasiswa ini.</p>}</section>
    </div><div><aside className="bc4-panel bc4-generalScholarshipInfo"><h2>Informasi Beasiswa</h2><dl className="bc4-facts">{[["Penyelenggara",known(program.provider)],["Jenjang",known(program.level)],["Durasi",duration(program)],["Periode Pendaftaran",recommendationPeriod(program)]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{displayTitle(value)}</dd></div>)}</dl>{program.registrationUrl&&<a className="bc4-button bc4-officialSite" href={program.registrationUrl} target="_blank" rel="noopener noreferrer">Buka Situs Resmi</a>}{program.officialSources?.length>0&&<div className="bc4-officialSources"><h3>Rujukan Resmi</h3><p>Informasi program dirujuk dari sumber berikut:</p>{program.officialSources.map(source=><a key={source.url} className="bc4-button" href={source.url} target="_blank" rel="noopener noreferrer">Informasi Resmi · {source.label}</a>)}</div>}</aside>
    <aside className="bc4-aiCta"><h2>Masih Ada yang Ingin Ditanyakan?</h2><p>Tanyakan persyaratan atau cara mendaftar beasiswa ini.</p><Link className="bc4-button" href={"/siswa/rekomendasi-beasiswa/chat?beasiswa="+program.id}>Tanya tentang Beasiswa Ini</Link></aside>
   </div></div>
  </>}
 </B4Shell>;
}
