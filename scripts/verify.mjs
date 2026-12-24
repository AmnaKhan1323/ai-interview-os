// Automated proof suite: engine correctness + API contract against a running
// server (BASE_URL). Run: npm run build && npm start & npm run verify
import assert from "node:assert";
const base=process.env.BASE_URL||"http://localhost:3000";
let pass=0; const ok=(name,cond)=>{assert(cond,name);pass++;console.log("PASS",name);};
const j=async(p,init)=>{const r=await fetch(base+p,init);return {s:r.status,h:r.headers,b:await r.json().catch(()=>({}))};};
const post=(p,body)=>j(p,{method:"POST",headers:{"content-type":"application/json"},body:typeof body==="string"?body:JSON.stringify(body)});

const h=await j("/api/health");
ok("health deep checks all true",h.s===200&&h.b.ok&&Object.values(h.b.checks).every(Boolean));
const a=await post("/api/interview",{resume:"React TypeScript Node.js PostgreSQL",jd:"React TypeScript Kafka",role:"Full-Stack Engineer",company:"Google"});
ok("analyze match math",a.b.match===67&&a.b.gaps.includes("Kafka")&&a.b.questions.length>5);
const sc=await post("/api/interview",{action:"score",question:"Tell me about a project",answer:"First I built a production React dashboard, then added caching because latency was high, finally cut load time 50% for 500 users."});
ok("score bounded + dimensions",sc.b.score>0&&sc.b.score<=98&&!!sc.b.dimensions);
const bad=await post("/api/interview","{not json");
ok("invalid JSON rejected 400",bad.s===400);
const big=await post("/api/interview",{resume:"x".repeat(200000),jd:"React"});
ok("oversized payload rejected 413",big.s===413);
const unk=await post("/api/interview",{action:"drop-tables"});
ok("unknown action rejected 400",unk.s===400);
const rag=await j("/api/rag?q=kafka");
ok("rag grounded result",rag.b.results.length>0&&/kafka/i.test(rag.b.results[0].title+rag.b.results[0].text));
const gql=await post("/api/graphql",{query:"{ skills }"});
ok("graphql skills",Array.isArray(gql.b.data.skills)&&gql.b.data.skills.length>10);
const deep=await post("/api/graphql",{query:"{ a { b { c { d } } } }"});
ok("graphql deep query rejected",deep.s===400);
const home=await fetch(base+"/");
ok("security headers present",!!home.headers.get("content-security-policy")&&home.headers.get("x-frame-options")==="DENY"&&!!home.headers.get("strict-transport-security"));
console.log(`\n${pass}/${pass} checks passed against ${base}`);
