import {extractSkills,ragSearch,scoreAnswer,SKILLS} from "@/lib/engine";
import {json} from "@/lib/security";
// Deep health: actually exercises the scoring, skill-extraction and retrieval
// engines, so "ok" means the product logic works, not just that a process is up.
export async function GET(){
 const t0=Date.now();
 const checks={
  skills:SKILLS.length>0&&extractSkills("React TypeScript Node.js").length===3,
  scoring:scoreAnswer("First I built a production React app, then cut latency 40% for 500 users because caching helped.","Tell me about a project").score>0,
  retrieval:ragSearch("kafka").length>0,
 };
 const ok=Object.values(checks).every(Boolean);
 return json({ok,service:"AI Interview OS",version:"1.1.0",checks,
  engine:"deterministic rubric (no external model dependency)",
  latencyMs:Date.now()-t0,time:new Date().toISOString()},ok?200:503);
}
