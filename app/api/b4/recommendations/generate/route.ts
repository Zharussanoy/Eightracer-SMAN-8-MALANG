import {NextRequest} from "next/server";
import {authResponse,AuthError} from "@/lib/server/backend-auth";
import {backendRecommendations,recommendationFailure,recommendationInput} from "@/lib/server/backend-recommendations";
import {parseScholarshipChat,parseStudentRecommendations} from "@/lib/b4-recommendation-data";
import {parseGeneralScholarshipPage,type GeneralScholarship} from "@/lib/b4-general-scholarships";

function localDate(){
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
 const part=(type:Intl.DateTimeFormatPartTypes)=>parts.find(value=>value.type===type)?.value??"";
 return `${part("year")}-${part("month")}-${part("day")}`;
}
function formatDate(value:string){
 const date=value.slice(0,10);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return "Jadwal belum dicatat di katalog.";
 return new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(new Date(`${date}T12:00:00+07:00`));
}
function schedule(program:GeneralScholarship,today:string){
 if(program.opens&&program.closes){
  const open=program.opens.slice(0,10),close=program.closes.slice(0,10);
  if(close<today)return `Periode tercatat ${formatDate(program.opens)}–${formatDate(program.closes)}.`;
  if(open<=today&&today<=close)return `Tercatat dibuka sampai ${formatDate(program.closes)}.`;
  if(open>today&&close>=open)return `Dijadwalkan ${formatDate(program.opens)}–${formatDate(program.closes)}.`;
  if(open>close)return "Tanggal pada katalog perlu diperiksa kembali.";
  return `Periode tercatat ${formatDate(program.opens)}–${formatDate(program.closes)}.`;
 }
 if(program.opens)return `Tanggal buka tercatat ${formatDate(program.opens)}.`;
 if(program.period)return program.period;
 return "Jadwal belum dicatat di katalog.";
}
function generalAnswer(programs:GeneralScholarship[]){
 const today=localDate();
 const sorted=[...programs].sort((a,b)=>{
  const priority=(p:GeneralScholarship)=>p.opens&&p.closes&&p.opens.slice(0,10)<=today&&today<=p.closes.slice(0,10)?0:p.opens&&p.opens.slice(0,10)>today?1:2;
  return priority(a)-priority(b)||a.name.localeCompare(b.name,"id");
 }).slice(0,8);
 const clean=(value:string)=>value.replace(/<[^>]*>/g," ").replace(/[\r\n\t]+/g," ").replace(/[*_`\[\]]/g,"").replace(/\s+/g," ").trim();
 const entries=sorted.map(program=>[
  `**${clean(program.name)}**`,
  `Penyelenggara: ${clean(program.provider??"Belum dicatat.")}`,
  `Jenjang: ${clean(program.level)}.`,
  `Jadwal: ${clean(schedule(program,today))}`,
  program.description?`Ringkasan: ${clean(program.description).slice(0,360)}`:null,
  program.registrationUrl?`Tautan pendaftaran: ${program.registrationUrl}`:null,
 ].filter(Boolean).join("\n")).join("\n\n");
 const answer=sorted.length
  ? `Data profilmu belum cukup atau belum terverifikasi untuk menghitung kecocokan pribadi. Berikut informasi umum dari katalog beasiswa sekolah.\n\n${entries}\n\nJadwal dan persyaratan dapat berubah. Periksa kembali informasi terbaru dari penyelenggara sebelum mendaftar.`
  : "Data profilmu belum cukup untuk menghitung kecocokan pribadi, dan katalog belum memuat program beasiswa aktif. Coba lagi nanti atau tanyakan informasi kepada Guru BK.";
 return {answer,llm_used:false,status:"general_information",beasiswa_id:null,suggestions:sorted.map(program=>({id:program.id,nama_beasiswa:program.name,jenjang:program.level}))};
}
async function generalFallback(request:NextRequest){
 const raw=await backendRecommendations(request,"/beasiswa-siswa",{query:new URLSearchParams({page:"1"})});
 const page=parseGeneralScholarshipPage(raw);
 const remaining=Array.from({length:Math.min(49,Math.max(0,page.lastPage-1))},(_,index)=>index+2);
 const pages=await Promise.all(remaining.map(async currentPage=>parseGeneralScholarshipPage(await backendRecommendations(request,"/beasiswa-siswa",{query:new URLSearchParams({page:String(currentPage)})}))));
 const catalog=[...page.data,...pages.flatMap(result=>result.data)];
 return authResponse({...parseScholarshipChat({data:generalAnswer(catalog)}),state:"general_information"});
}

export async function POST(request:NextRequest){
 try{
  const body=await recommendationInput(request,["target_jenjang"]);
  if(request.nextUrl.search||body.target_jenjang!==undefined&&!["SMA","Kuliah"].includes(String(body.target_jenjang)))throw new AuthError(422,"Pilih jenjang yang valid.");
  const payload=await backendRecommendations(request,"/rekomendasi-beasiswa/saya/generate",{method:"POST",body}) as {state?:string;generated_at?:string;profile_data_ready?:boolean};
  if(payload.state==="general_information") return authResponse({...parseScholarshipChat(payload),state:"general_information"});
  // Never trust a legacy/partial backend response to emit personal scores.
  // A current backend explicitly proves it checked the authenticated profile.
  if(payload.state==="ready"&&payload.profile_data_ready!==true)return await generalFallback(request);
  if(payload.state!=="ready"||typeof payload.generated_at!=="string")throw new AuthError(502,"Hasil rekomendasi belum dapat dibaca.");
  return authResponse({data:parseStudentRecommendations(payload),state:"ready",generatedAt:payload.generated_at});
 }catch(error){return recommendationFailure(error,request);}
}
