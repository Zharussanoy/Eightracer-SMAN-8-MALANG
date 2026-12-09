import {NextRequest} from "next/server";
import {authResponse,AuthError} from "@/lib/server/backend-auth";
import {backendRecommendations,recommendationFailure} from "@/lib/server/backend-recommendations";
import {parseStudentRecommendations,parseRecommendationDraft} from "@/lib/b4-recommendation-data";
export async function GET(request:NextRequest){
 try{const q=request.nextUrl.searchParams;
 if([...q.keys()].some(k=>k!=="role"||q.getAll(k).length!==1)||q.has("role")&&!["admin","siswa"].includes(q.get("role")!))throw new AuthError(422,"Filter rekomendasi tidak valid.");
 const mine=q.get("role")==="siswa";
 const payload=await backendRecommendations(request,mine?"/rekomendasi-beasiswa/saya":"/rekomendasi-beasiswa") as {data?:unknown[];state?:string;generated_at?:string|null;profile_data_ready?:boolean};
 if(mine&&payload.profile_data_ready!==true)return authResponse({data:[],state:payload.state??"profile_insufficient",generatedAt:payload.generated_at??null});
 if(mine)return authResponse({data:parseStudentRecommendations(payload),state:payload.state??"ready",generatedAt:payload.generated_at??null});
 if(!Array.isArray(payload.data))throw Error("Invalid list");return authResponse({data:payload.data.map(v=>parseRecommendationDraft(v))});
 }catch(e){return recommendationFailure(e,request);}
}
