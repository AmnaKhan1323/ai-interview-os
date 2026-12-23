import {NextResponse} from "next/server";export async function GET(){return NextResponse.json({ok:true,service:"AI Interview OS",free:true,time:new Date().toISOString()});}
