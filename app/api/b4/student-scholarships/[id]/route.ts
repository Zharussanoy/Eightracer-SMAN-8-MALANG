import {NextRequest} from "next/server";
import {AuthError,authResponse} from "@/lib/server/backend-auth";
import {backendRecommendations,recommendationFailure,recommendationId} from "@/lib/server/backend-recommendations";
import {parseGeneralScholarship} from "@/lib/b4-general-scholarships";
export async function GET(request:NextRequest,context:{params:Promise<{id:string}>}){try{
 const query=request.nextUrl.searchParams;
 if([...query.keys()].some(key=>key!=="recipient_page"||query.getAll(key).length!==1)||query.has("recipient_page")&&(!/^[1-9]\d*$/.test(query.get("recipient_page")!)||Number(query.get("recipient_page"))>10000))throw new AuthError(422,"Halaman penerima beasiswa tidak valid.");
 const id=recommendationId((await context.params).id),payload=await backendRecommendations(request,"/beasiswa-siswa/"+id,{query}) as {data:unknown};
 const program=parseGeneralScholarship(payload.data,true);if(program.id!==id)throw new AuthError(502,"Informasi beasiswa belum dapat dibaca.");
 return authResponse({data:program});
}catch(error){return recommendationFailure(error,request);}}
