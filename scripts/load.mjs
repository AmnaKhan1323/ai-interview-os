// Honest local load proof: N requests, fixed concurrency, reports p50/p95/max
// and error rate. Local numbers only — not a production capacity claim.
const base=process.env.BASE_URL||"http://localhost:3000";
const N=Number(process.env.N||300),C=Number(process.env.C||20);
const times=[];let errors=0,done=0;
async function worker(){while(done<N){done++;const t0=performance.now();
 try{const r=await fetch(base+"/api/interview",{method:"POST",headers:{"content-type":"application/json","x-forwarded-for":`10.0.${done>>8}.${done&255}`},
  body:JSON.stringify({resume:"React TypeScript Node.js PostgreSQL Redis Docker",jd:"React TypeScript Node.js Kafka System Design"})});
  await r.text(); if(!r.ok)errors++;}catch{errors++;}
 times.push(performance.now()-t0);}}
const t0=Date.now();await Promise.all(Array.from({length:C},worker));
times.sort((a,b)=>a-b);const q=p=>Math.round(times[Math.min(times.length-1,Math.floor(p*times.length))]);
console.log(JSON.stringify({requests:N,concurrency:C,wallMs:Date.now()-t0,
 rps:Math.round(N/((Date.now()-t0)/1000)),p50Ms:q(.5),p95Ms:q(.95),maxMs:Math.round(times.at(-1)),errors},null,2));
