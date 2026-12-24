import {SKILLS} from "@/lib/engine";
import {rateLimit,tooMany,json,str,readJson} from "@/lib/security";
// Minimal GraphQL-over-HTTP endpoint with query length/depth guards: only the
// two documented fields resolve, everything else is rejected, so there is no
// resolver surface for injection or expensive nested queries.
export async function POST(req:Request){
 const r=rateLimit(req,60); if(!r.ok)return tooMany(r);
 const {body,error}=await readJson(req,4096); if(error)return error;
 const query=str(body.query,1000);
 if((query.match(/{/g)||[]).length>3)return json({errors:[{message:"Query too deep"}]},400);
 if(/\bskills\b/.test(query))return json({data:{skills:SKILLS}});
 if(/\bhealth\b/.test(query))return json({data:{health:"ok",service:"ai-interview-os"}});
 return json({errors:[{message:"Try { skills } or { health }"}]},400);
}
export async function GET(){return json({data:{health:"ok"}});}
