"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {useUser} from "@/context/UserContext";
import {recommendationRequest,type StudentRecommendation} from "@/lib/b4-recommendation-data";

export function useStudentRecommendations(){
 const {currentUser,refreshSession}=useUser(),router=useRouter();
 const [result,setResult]=useState<{data?:StudentRecommendation[];error?:string;state?:string;generatedAt?:string|null;owner?:string}>();
 const [retry,setRetry]=useState(0);
 useEffect(()=>{
  if(currentUser.role!=="siswa")return;
  // Let read-only requests settle; browser request tracers can leave rejected abort promises.
  let disposed=false,running=false;
  async function refresh(){
   if(running||disposed)return;
   running=true;
   try{
    // The Next proxy allows up to 30 seconds for the authenticated Laravel read.
    // Keep the browser deadline above that budget so a slow database response
    // does not get aborted just before the proxy can return it.
    const value=await recommendationRequest<{data:StudentRecommendation[];state?:string;generatedAt?:string|null}>("/api/b4/rekomendasi?role=siswa",{signal:AbortSignal.timeout(35_000)});
    if(!disposed)setResult({...value,owner:String(currentUser.id)});
   }catch(error){
    if(disposed)return;
    if(error&&typeof error==="object"&&"status" in error&&error.status===401){void refreshSession();router.replace("/login");}
    setResult({owner:String(currentUser.id),error:error instanceof Error&&["TimeoutError","AbortError"].includes(error.name)?"Hasil rekomendasi terlalu lama dimuat. Periksa koneksi lalu muat ulang halaman.":error instanceof Error?error.message:"Rekomendasi belum dapat dimuat."});
   }finally{running=false;}
  }
  const visible=()=>{if(document.visibilityState==="visible")void refresh();};
  void refresh();window.addEventListener("focus",visible);document.addEventListener("visibilitychange",visible);
  return()=>{disposed=true;window.removeEventListener("focus",visible);document.removeEventListener("visibilitychange",visible);};
 },[currentUser.id,currentUser.role,refreshSession,router,retry]);
 const retryRequest=()=>{setResult(undefined);setRetry(value=>value+1);};
 return {result:result?.owner===String(currentUser.id)?result:undefined,allowed:currentUser.role==="siswa",retry:retryRequest};
}
