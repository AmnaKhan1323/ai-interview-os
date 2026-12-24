import {extractSkills,questionsFor,scoreAnswer} from "@/lib/engine";
import {radar,learningPlan,interviewPlan,scoreDimensions,starScaffold,negotiation,capacity,BEHAVIORAL} from "@/lib/advanced";
import {rateLimit,tooMany,json,str,num,readJson} from "@/lib/security";
export async function POST(req:Request){
 const r=rateLimit(req,60); if(!r.ok)return tooMany(r);
 const {body:b,error}=await readJson(req); if(error)return error;
 const action=str(b.action,32);
 if(action==="score"){const a=str(b.answer,8000),q=str(b.question,2000);const base=scoreAnswer(a,q);return json({...base,dimensions:scoreDimensions(a,q,base.score)});}
 if(action==="star")return json(starScaffold(str(b.story,8000)));
 if(action==="negotiate")return json({script:negotiation(str(b.role,120)||"this",str(b.current,120),str(b.expected,120))});
 if(action==="capacity")return json(capacity(num(b.dau,1,1e10,1000000),num(b.actions,1,10000,20),num(b.payloadKB,0.1,10000,2)));
 if(action&&action!=="analyze")return json({error:"Unknown action"},400);
 const resumeSkills=extractSkills(str(b.resume));const jdSkills=extractSkills(str(b.jd));
 const matched=jdSkills.filter(s=>resumeSkills.includes(s));const gaps=jdSkills.filter(s=>!resumeSkills.includes(s));
 const match=jdSkills.length?Math.round(matched.length/jdSkills.length*100):0;
 const company=str(b.company,120)||"Startup / Product Co";
 return json({resumeSkills,jdSkills,matched,gaps,match,
  questions:questionsFor(jdSkills.length?jdSkills:resumeSkills,str(b.role,120)||"Full-Stack Engineer",company),
  behavioral:BEHAVIORAL,radar:radar(resumeSkills,jdSkills),plan:interviewPlan(company,match,gaps),learning:learningPlan(gaps),
  verdict:match>=85?"Strong hire signal — interview-ready, polish speed + stories":match>=70?"Hire-leaning — close top gaps, mock weekly":match>=50?"Mixed — build proof for gaps before applying":"Not yet — follow 7/30/90 plan, then re-analyze"});
}
export async function GET(){return json({error:"Use POST"},405);}
