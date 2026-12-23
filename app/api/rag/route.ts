import {NextResponse} from "next/server";import {ragSearch} from "@/lib/engine";
export async function GET(req:Request){const q=new URL(req.url).searchParams.get("q")||"system design";return NextResponse.json({query:q,results:ragSearch(q)});}
