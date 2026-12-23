import {NextResponse} from "next/server";
import {extractSkills,questionsFor,scoreAnswer} from "@/lib/engine";
import {radar,learningPlan,interviewPlan,scoreDimensions,starScaffold,negotiation,capacity,BEHAVIORAL} from "@/lib/advanced";
export async function POST(req:Request){
 let b:any;try{b=await req.json();}catch{return NextResponse.json({error:"Invalid JSON"},{status:400});}
 if(b.action==="score"){const base=scoreAnswer(b.answer||"",b.question||"");return NextResponse.json({...base,dimensions:scoreDimensions(b.answer||"",b.question||"",base.score)});}
 if(b.action==="star")return NextResponse.json(starScaffold(b.story||""));
 if(b.action==="negotiate")return NextResponse.json({script:negotiation(b.role||"this",b.current||"",b.expected||"")});
 if(b.action==="capacity")return NextResponse.json(capacity(Number(b.dau)||1000000,Number(b.actions)||20,Number(b.payloadKB)||2));
 if(b.action&&b.action!=="analyze")return NextResponse.json({error:"Unknown action"},{status:400});
 const resumeSkills=extractSkills(b.resume||"");const jdSkills=extractSkills(b.jd||"");
 const matched=jdSkills.filter(s=>resumeSkills.includes(s));const gaps=jdSkills.filter(s=>!resumeSkills.includes(s));
 const match=jdSkills.length?Math.round(matched.length/jdSkills.length*100):0;
 const company=b.company||"Startup / Product Co";
 return NextResponse.json({resumeSkills,jdSkills,matched,gaps,match,
  questions:questionsFor(jdSkills.length?jdSkills:resumeSkills,b.role||"Full-Stack Engineer",company),
  behavioral:BEHAVIORAL,radar:radar(resumeSkills,jdSkills),plan:interviewPlan(company,match,gaps),learning:learningPlan(gaps),
  verdict:match>=85?"Strong hire signal — interview-ready, polish speed + stories":match>=70?"Hire-leaning — close top gaps, mock weekly":match>=50?"Mixed — build proof for gaps before applying":"Not yet — follow 7/30/90 plan, then re-analyze"});
}
