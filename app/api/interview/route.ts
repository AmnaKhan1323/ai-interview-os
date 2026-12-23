import {NextResponse} from "next/server";import {extractSkills,questionsFor,scoreAnswer} from "@/lib/engine";
export async function POST(req:Request){let b:any;try{b=await req.json();}catch{return NextResponse.json({error:"Invalid JSON"},{status:400});}
 if(b.action==="score")return NextResponse.json(scoreAnswer(b.answer||"",b.question||""));
 const resumeSkills=extractSkills(b.resume||"");const jdSkills=extractSkills(b.jd||"");
 const matched=jdSkills.filter(s=>resumeSkills.includes(s));const gaps=jdSkills.filter(s=>!resumeSkills.includes(s));
 const match=jdSkills.length?Math.round(matched.length/jdSkills.length*100):Math.min(95,40+resumeSkills.length*3);
 return NextResponse.json({resumeSkills,jdSkills,matched,gaps,match,questions:questionsFor(jdSkills.length?jdSkills:resumeSkills,b.role||"Full-Stack Engineer",b.company||"")});}
