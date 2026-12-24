import {ragSearch} from "@/lib/engine";
import {rateLimit,tooMany,json,str} from "@/lib/security";
export async function GET(req:Request){
 const r=rateLimit(req,120); if(!r.ok)return tooMany(r);
 const q=str(new URL(req.url).searchParams.get("q")||"system design",200);
 return json({query:q,results:ragSearch(q)});
}
