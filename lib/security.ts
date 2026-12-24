import {NextResponse} from "next/server";

// Per-instance sliding-window rate limiter. Honest scope: on serverless each
// instance keeps its own counters, so this blunts abuse bursts; a shared
// store (Redis) is the documented scale-out step in docs/TRUST_AND_SCALE.md.
const buckets=new Map<string,{count:number;reset:number}>();
export function rateLimit(req:Request,limit=60,windowMs=60_000){
 const ip=(req.headers.get("x-forwarded-for")||"local").split(",")[0].trim();
 const key=ip+":"+new URL(req.url).pathname;
 const now=Date.now();
 let b=buckets.get(key);
 if(!b||now>b.reset){b={count:0,reset:now+windowMs};buckets.set(key,b);}
 b.count++;
 if(buckets.size>5000){for(const [k,v] of buckets)if(now>v.reset)buckets.delete(k);}
 const remaining=Math.max(0,limit-b.count);
 return {ok:b.count<=limit,remaining,retryAfter:Math.ceil((b.reset-now)/1000)};
}
export function tooMany(r:{retryAfter:number}){
 return NextResponse.json({error:"Too many requests. Please retry shortly."},
  {status:429,headers:{"Retry-After":String(r.retryAfter),"Cache-Control":"no-store"}});
}
export const noStore={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
export function json(data:unknown,status=200){
 return NextResponse.json(data,{status,headers:noStore});
}
// Bounded string: non-strings become "", oversized input is truncated so a
// single request can never force unbounded CPU/memory in the engine.
export function str(v:unknown,max=20_000){return typeof v==="string"?v.slice(0,max):"";}
export function num(v:unknown,min:number,max:number,fallback:number){
 const n=Number(v);return Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;
}
export async function readJson(req:Request,maxBytes=64_000){
 const len=Number(req.headers.get("content-length")||0);
 if(len>maxBytes)return {error:json({error:"Payload too large"},413)};
 const text=await req.text().catch(()=>"");
 if(text.length>maxBytes)return {error:json({error:"Payload too large"},413)};
 try{return {body:JSON.parse(text||"{}")};}
 catch{return {error:json({error:"Invalid JSON"},400)};}
}
