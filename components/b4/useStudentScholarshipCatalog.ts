"use client";

import { b4Fetch } from "@/lib/b4-fetch";
import {useEffect,useState} from "react";
import {useUser} from "@/context/UserContext";
export function useStudentScholarshipCatalog<T>(path:string|null){
 const {currentUser,authStatus,refreshSession}=useUser();
 const [state,setState]=useState<{key:string;data?:T;error?:string}>(),[retry,setRetry]=useState(0);
 const key=String(currentUser?.id??"anonymous")+":"+path+":"+retry;
 useEffect(()=>{
  if(!path||authStatus!=="authenticated")return;const requestPath=path;let disposed=false;
  async function load(){if(disposed)return;try{
   // The Next proxy allows 30 seconds for the Laravel/Supabase response; keep
   // the browser alive slightly longer so it does not abort a request in flight.
   const response=await b4Fetch(requestPath,{headers:{Accept:"application/json"},credentials:"same-origin",cache:"no-store",signal:AbortSignal.timeout(35_000)});
   const payload=await response.json().catch(()=>null);if(disposed)return;
   if(!response.ok){if(response.status===401)void refreshSession();throw Error(payload?.message??"Informasi beasiswa belum dapat dimuat.");}
   setState({key,data:payload as T});
  }catch(error){if(!disposed)setState({key,error:error instanceof Error&&["TimeoutError","AbortError"].includes(error.name)?"Informasi beasiswa terlalu lama dimuat. Periksa koneksi lalu coba lagi.":error instanceof Error?error.message:"Informasi beasiswa belum dapat dimuat."});}}
  void load();
  return()=>{disposed=true;};
 },[path,key,authStatus,refreshSession]);
 const current=state?.key===key?state:undefined;
 return {data:current?.data,error:current?.error,retry:()=>setRetry(v=>v+1)};
}
