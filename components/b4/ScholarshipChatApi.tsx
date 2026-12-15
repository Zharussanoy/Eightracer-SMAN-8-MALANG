"use client";

import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import FigmaIcon from "./FigmaIcon";
import {useUser} from "@/context/UserContext";
import {recommendationRequest,type ScholarshipChatReply,type StudentRecommendation} from "@/lib/b4-recommendation-data";
import B4Shell from "./B4Shell";
import {useStudentRecommendations} from "./useStudentRecommendations";
import ChatMessageText from "./ChatMessageText";
import type {GeneralScholarship} from "@/lib/b4-general-scholarships";
import {useStudentScholarshipCatalog} from "./useStudentScholarshipCatalog";
import {isRecommendationRequest,scholarshipChatFailure,scholarshipFollowups} from "@/lib/b4-recommendation-copy";
import { displayTitle } from "@/lib/display-copy";

type Message={role:"user"|"bot";text:string;recommendationId?:string;followups?:string[]};
const suggestions=["Beasiswa apa yang sesuai dengan profilku?","Bagaimana cara memilih beasiswa?","Apa saja persyaratannya?","Dokumen apa yang perlu disiapkan?"];
function isProgramIndependentQuestion(question:string){
 const q=question.toLocaleLowerCase("id-ID");
 if(/\b(?:program|beasiswa)\s+(?:ini|tersebut)\b/u.test(q))return false;
 return /(?:bagaimana|gimana|cara).{0,40}(?:memperbarui|memperbaiki|mengubah|ubah|edit|melengkapi).{0,40}(?:profil|biodata|data)|(?:profil|biodata|data).{0,40}(?:diperbarui|diubah|diisi|diedit)/u.test(q)
  || /(?:informasi|data).{0,35}(?:profil|biodata)|(?:profil|biodata).{0,35}(?:dilengkapi|diperbarui|diubah|diisi)/u.test(q)
  || /(?:program|beasiswa)\s+(?:mana|apa).{0,45}(?:tersedia|dibuka|sedang buka|aktif)|beasiswa apa yang tersedia/u.test(q)
  || /(?:dokumen|berkas)\s+apa.{0,35}(?:disiapkan|dibutuhkan|diperlukan)|apa saja persyaratan beasiswa/u.test(q)
  || (isRecommendationRequest(question)&&!/(?:beasiswa|program)\s+(?:ini|tersebut)/u.test(q));
}
function ScholarshipChatSession({recommendationId,targetLevel}:{recommendationId?:string;targetLevel?:string}){
 const {currentUser,authStatus}=useUser();
 const sessionReady=authStatus==="authenticated";
 const selected=recommendationId&&/^[1-9]\d*$/.test(recommendationId)&&Number.isSafeInteger(Number(recommendationId))?Number(recommendationId):undefined;
 const [messages,setMessages]=useState<Message[]>([]),[input,setInput]=useState(""),[busy,setBusy]=useState(false);
 const {result}=useStudentRecommendations();
 const [calculated,setCalculated]=useState<StudentRecommendation[]|null>(null);
 const recommendations=calculated??result?.data??[];
 const [cooldown,setCooldown]=useState(0);
 useEffect(()=>{if(cooldown<=0)return;const timer=setTimeout(()=>setCooldown(value=>Math.max(0,value-1)),1000);return()=>clearTimeout(timer);},[cooldown]);
 const [mode,setMode]=useState<string|null>(null),lock=useRef(false),end=useRef<HTMLDivElement>(null);
 const conversation=useRef<{userId:string;scholarshipId:number|undefined}>({userId:String(currentUser.id),scholarshipId:selected});
 useEffect(()=>{if(messages.length)end.current?.scrollIntoView({behavior:"smooth",block:"nearest"});},[messages,busy]);
 const programInfo=useStudentScholarshipCatalog<{data:GeneralScholarship}>(selected?"/api/b4/student-scholarships/"+selected:null);
 const context=programInfo.data?.data??recommendations.find(item=>item.scholarshipId===selected);
 const contextReady=!selected||!!programInfo.data;
 const showProgramNotice=!!selected&&!!(programInfo.error||!contextReady);
 const questions=selected?scholarshipFollowups({programSelected:true,hasRecipients:(programInfo.data?.data.recipients?.total??0)>0}):suggestions;
 async function send(question:string){
  if(lock.current||!contextReady||cooldown>0||!question.trim()||currentUser.role!=="siswa"||!sessionReady)return;
  lock.current=true;setBusy(true);setInput("");setMessages(v=>[...v,{role:"user",text:question.trim()}]);
  try{
   const overview=isRecommendationRequest(question);
   const independent=isProgramIndependentQuestion(question);
   const focused=independent?undefined:conversation.current.userId===String(currentUser.id)?conversation.current.scholarshipId:selected;
   if(independent)conversation.current={userId:String(currentUser.id),scholarshipId:undefined};
   if(overview && (!selected||independent)){
    const generated=await recommendationRequest<({data:StudentRecommendation[];state:"ready"}|(ScholarshipChatReply&{state:"general_information"}))>("/api/b4/recommendations/generate",{method:"POST",body:(targetLevel??(context&&["SMA","Kuliah"].includes(context.level??"")?context.level:undefined))?{target_jenjang:targetLevel??context?.level}:{}});
    if(generated.state==="general_information"){
     const reply=focused?await recommendationRequest<ScholarshipChatReply>("/api/b4/recommendations/chat",{method:"POST",body:{message:question.trim(),beasiswa_id:focused,...(targetLevel?{target_jenjang:targetLevel}:{})}}):generated;
     setMessages(v=>[...v,{role:"bot",text:reply.answer,followups:scholarshipFollowups({programSelected:!!focused,hasRecipients:(programInfo.data?.data.recipients?.total??0)>0,question:question.trim()})}]);
     conversation.current={userId:String(currentUser.id),scholarshipId:reply.scholarshipId??focused};
     setMode("Jawaban ini memakai informasi program yang tercatat. Rekomendasi pribadi belum dihitung.");
     return;
    }
    setCalculated(generated.data);
    const focusedItems=focused?generated.data.filter(item=>item.scholarshipId===focused):generated.data;
    const first=focusedItems[0];
    conversation.current={userId:String(currentUser.id),scholarshipId:focused??first?.scholarshipId};
    const list=focusedItems.slice(0,3).map(item=>"- **"+item.name+"**: "+(item.complete&&item.score!==null?"skor kecocokan "+item.score+"/100":"sebagian kriteria belum dapat dinilai")).join("\n");
    setMessages(v=>[...v,{role:"bot",text:focusedItems.length?"Rekomendasimu sudah siap! 🎓\n\n**Pilihan berdasarkan profilmu:**\n"+list+"\n\nPenilaian ini memakai data profil siswa yang sedang masuk dan kriteria beasiswa yang tercatat di basis data sekolah. Skor menunjukkan kecocokan dengan kriteria tersebut, bukan peluang pasti diterima. Buka detail untuk melihat kriteria yang dinilai.":"Belum ada program yang dapat dinilai dengan data saat ini. Kamu tetap bisa melihat katalog dan bertanya tentang program beasiswa. Jika ingin meminta rekomendasi pribadi, lengkapi data profil yang diperlukan.",recommendationId:first?.key,followups:scholarshipFollowups({programSelected:!!focused,hasRecommendations:focusedItems.length>0})}]);
    setMode("Rekomendasi dihitung dari profil dan kriteria program yang tercatat.");
    return;
   }
   const remembered=conversation.current.userId===String(currentUser.id)?conversation.current.scholarshipId:undefined;
   const programId=independent||overview ? undefined : selected ? (remembered??selected) : remembered;
   const reply=await recommendationRequest<ScholarshipChatReply>("/api/b4/recommendations/chat",{method:"POST",body:{message:question.trim(),...(targetLevel?{target_jenjang:targetLevel}:{}),...(programId?{beasiswa_id:programId}:{})}});
   conversation.current={userId:String(currentUser.id),scholarshipId:independent?undefined:reply.scholarshipId??undefined};
   const linked=recommendations.find(item=>item.scholarshipId===reply.scholarshipId);
   const hasProgramContext=!independent&&!!(selected||reply.scholarshipId);
   const hasRecipients=selected?((programInfo.data?.data.recipients?.total??0)>0):recommendations.some(item=>item.scholarshipId===reply.scholarshipId);
   const hasSelectedRecommendation=!!recommendations.find(item=>item.scholarshipId===reply.scholarshipId&&item.scholarshipId===programId);
   setMessages(v=>[...v,{role:"bot",text:reply.answer,recommendationId:linked?.key,followups:scholarshipFollowups({programSelected:hasProgramContext,hasRecommendations:hasSelectedRecommendation,hasRecipients,question:question.trim()})}]);
   setMode(reply.llmUsed?"Jawaban disusun dari informasi program dan data yang tersedia.":"Jawaban memakai informasi program dan ketentuan yang tercatat.");
  }catch(error){
   if(error&&typeof error==="object"&&"status" in error&&error.status===429){
    const seconds="retryAfter" in error&&typeof error.retryAfter==="number"?error.retryAfter:60;
    setCooldown(Math.max(1,Math.min(300,Math.ceil(seconds))));setInput(question.trim());
   }
   const failed=error&&typeof error==="object"&&"status" in error?Number(error.status):0;
   const failureMessage=error&&typeof error==="object"&&"message" in error&&typeof error.message==="string"?error.message:"";
   setMessages(v=>[...v,{role:"bot",text:scholarshipChatFailure(failed,failureMessage)}]);
  }
  finally{lock.current=false;setBusy(false);}
 }
 return <B4Shell student showDemoProfile={false} title="AI Beasiswa" description="Tanyakan informasi beasiswa atau minta rekomendasi berdasarkan profilmu." dataNote="">
  <section className={`bc4-chat${showProgramNotice?" bc4-chatWithNotice":""}`}><header className="bc4-chatHeader"><FigmaIcon name="bot" size={36}/><div><h2>Eightracer AI</h2><p>Asisten Informasi Beasiswa</p></div></header>
   {!sessionReady&&<aside className="bc4-chatNotice bc4-chatNoticeError" role={authStatus==="unavailable"?"alert":"status"} aria-live="polite">
    <div><strong>{authStatus==="unavailable"?"Sesi Akun Belum Terverifikasi":"Memeriksa Sesi Akun"}</strong><p>{authStatus==="unavailable"?"Masuk kembali untuk memastikan informasi rekomendasi berasal dari akun yang sedang digunakan.":"Tunggu sebentar sampai sesi akun selesai diperiksa."}</p></div>
    {authStatus==="unavailable"&&<Link className="bc4-button" href="/login">Masuk Kembali</Link>}
   </aside>}
   {showProgramNotice&&<aside className={`bc4-chatNotice${programInfo.error?" bc4-chatNoticeError":""}`} role={programInfo.error?"alert":"status"} aria-live="polite">
    <div><strong>{programInfo.error?"Informasi Beasiswa Belum Tersedia":"Memuat Informasi Beasiswa"}</strong><p>{programInfo.error?"Periksa koneksi, lalu muat ulang detail program agar kamu bisa bertanya tentang beasiswa ini.":"Tunggu sebentar. Kolom pertanyaan akan aktif setelah detail beasiswa selesai dimuat."}</p></div>
    {programInfo.error&&<button type="button" className="bc4-button" onClick={programInfo.retry}>Muat Ulang</button>}
   </aside>}
   <div className="bc4-chatMessages" aria-live="polite"><div className="bc4-chatLine"><span className="bc4-botAvatar"><FigmaIcon name="botAvatar" size={30}/></span><div className="bc4-bubble"><p><strong>Hai {displayTitle(currentUser.name.trim().split(/\s+/)[0]||"teman")}! 👋🏻</strong></p><p>Aku bisa membantu menjelaskan program dan persyaratan beasiswa. Kamu juga bisa meminta rekomendasi berdasarkan data profil yang tersedia. 🎓</p><p>Jika ada informasi yang belum tercatat, aku akan menyebutkannya dengan jelas. Rekomendasi bukan jaminan diterima.</p>{context&&recommendationId&&<p>Beasiswa yang sedang dibahas: <strong>{displayTitle(context.name)}</strong></p>}{!messages.length&&<><h3>Pilih Pertanyaan untuk Memulai</h3><div className="bc4-chatSuggestions">{questions.map(question=><button key={question} disabled={busy||!contextReady||cooldown>0||currentUser.role!=="siswa"||!sessionReady} onClick={()=>void send(question)}>{question}</button>)}</div></>}</div></div>
    {messages.map((message,index)=>{
     const linked=recommendations.find(item=>item.key===message.recommendationId);
     return <div key={index} className={"bc4-chatLine "+(message.role==="user"?"bc4-chatUser":"")}>{message.role==="bot"&&<span className="bc4-botAvatar"><FigmaIcon name="botAvatar" size={30}/></span>}<div className="bc4-bubble">{message.role==="bot"?<ChatMessageText text={message.text}/>:<p>{message.text}</p>}{linked&&<div className="bc4-chatScholar"><h3><FigmaIcon name="graduate" size={25}/>{displayTitle(linked.name)}</h3><p>{displayTitle(linked.provider??"Belum dicatat")}</p><div className="bc4-chatScholarActions"><strong>Kecocokan: {linked.complete&&linked.score!==null?linked.score+"/100":"Belum dapat dinilai"}</strong><Link className="bc4-button" href={"/siswa/rekomendasi-beasiswa/catalog-"+linked.scholarshipId}>Lihat Detail Beasiswa</Link></div></div>}</div></div>;
    })}
    {busy&&<div className="bc4-chatLine"><span className="bc4-botAvatar"><FigmaIcon name="botAvatar" size={30}/></span><div className="bc4-bubble"><p role="status">Sedang menyiapkan jawaban dari informasi yang tersedia. Tunggu sebentar.</p></div></div>}<div ref={end}/>
   </div>
   {messages.at(-1)?.role==="bot"&&messages.at(-1)?.followups?.length? <div className="bc4-chatFollowups"><h3>Mau Tahu Lebih Lanjut?</h3><p>Pilih salah satu topik atau tulis pertanyaanmu sendiri.</p><div className="bc4-chatSuggestions">{messages.at(-1)!.followups!.map(question=><button type="button" key={question} disabled={busy||!contextReady||cooldown>0||currentUser.role!=="siswa"} onClick={()=>void send(question)}>{question}</button>)}</div></div>:null}
   <form className="bc4-chatInput" onSubmit={e=>{e.preventDefault();void send(input);}}><label className="b4-srOnly" htmlFor="b4-chat-question">Pertanyaan Tentang Beasiswa</label><input id="b4-chat-question" placeholder="Tulis pertanyaanmu tentang beasiswa…" value={input} maxLength={1000} disabled={busy||!contextReady||currentUser.role!=="siswa"||!sessionReady} onChange={e=>setInput(e.target.value)}/><button type="submit" disabled={busy||!contextReady||cooldown>0||input.trim().length<3||currentUser.role!=="siswa"||!sessionReady} aria-label={cooldown>0?"Tunggu "+cooldown+" detik":"Kirim pertanyaan"}><FigmaIcon name="send" size={30}/></button><small>{cooldown>0?"Tunggu "+cooldown+" detik. Pertanyaanmu tetap ada di kolom pesan.":!sessionReady?"Sesi akun harus terverifikasi sebelum mengirim pertanyaan.":mode??"Jawaban berdasarkan informasi yang tersedia."}</small></form>
  </section>
 </B4Shell>;
}

export default function ScholarshipChatApi(props:{recommendationId?:string;targetLevel?:string}){
 const {currentUser,authStatus}=useUser();
 // A chat belongs to the authenticated account. Remount on identity or program
 // changes so messages and calculated results from another session cannot linger.
 return <ScholarshipChatSession key={`${currentUser.id}:${authStatus}:${props.recommendationId??"catalog"}`} {...props}/>;
}
