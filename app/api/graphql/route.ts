import {NextResponse} from "next/server";import {SKILLS} from "@/lib/engine";
// Minimal GraphQL-over-HTTP endpoint (schema documented in README); no paid service needed.
export async function POST(req:Request){const {query}=await req.json().catch(()=>({query:""}));
 if(String(query).includes("skills"))return NextResponse.json({data:{skills:SKILLS}});
 if(String(query).includes("health"))return NextResponse.json({data:{health:"ok",service:"ai-interview-os",mode:"free"}});
 return NextResponse.json({data:{message:"Try { skills } or { health }"}});}
export async function GET(){return NextResponse.json({data:{health:"ok"}});}
