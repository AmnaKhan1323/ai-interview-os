"use client";
import {useEffect,useRef,useState} from "react";
import {ROLES} from "@/lib/roles";
import {useAntiCheat,IntegrityPanel,CameraProctor,acPacketLines,AC_MAX_MAJOR} from "./anticheat";
type CR={id:string;type:string;name:string;minutes:number;pass:number;focus:string;questions:string[]};
type Cfg={company:string;role:string;level:string;perQ:number;rounds:CR[]};
const TYPES=["HR / Recruiter Screen","Online Assessment","DSA Coding","Technical / Role Deep-Dive","LLD / Machine Coding","System Design","Debugging / Live Build","Behavioral","Managerial","Bar Raiser / Culture Fit","Director / Leadership","HR Final + Compensation","Custom Round"];
const LEVELS=["SDE-1 / Entry","SDE-2 / Mid-level","Senior / Staff-track","Principal / Leadership"];
let uid=0;const nid=()=>"r"+(++uid)+Math.random().toString(36).slice(2,6);
const blank=(type="Custom Round"):CR=>({id:nid(),type,name:type,minutes:45,pass:70,focus:"",questions:[""]});
const fromRole=(id:string):CR[]=>{const r=ROLES.find(x=>x.id===id)||ROLES[2];return r.rounds.map(x=>({id:nid(),type:x.name,name:x.name,minutes:x.minutes,pass:x.pass,focus:x.focus,questions:[...x.questions]}));};
function enc(c:Cfg){const slim={c:c.company,r:c.role,l:c.level,p:c.perQ,rounds:c.rounds.map(x=>({t:x.type,n:x.name,m:x.minutes,b:x.pass,f:x.focus,q:x.questions.filter(q=>q.trim())}))};
 return btoa(unescape(encodeURIComponent(JSON.stringify(slim)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function dec(s:string):Cfg|null{try{const j=JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,"+").replace(/_/g,"/")))));
 return {company:j.c||"Company",role:j.r||"Software Engineer",level:j.l||LEVELS[1],perQ:j.p||120,
 rounds:(j.rounds||[]).map((x:any)=>({id:nid(),type:x.t||"Custom Round",name:x.n||x.t||"Round",minutes:x.m||45,pass:x.b||70,focus:x.f||"",questions:(x.q||[]).filter(Boolean)}))};}catch{return null;}}
export default function Builder(){
 const [cfg,setCfg]=useState<Cfg>({company:"Google",role:"Full-Stack Engineer",level:LEVELS[1],perQ:120,rounds:fromRole("fullstack")});
 const [msg,setMsg]=useState("");const [run,setRun]=useState<Cfg|null>(null);
 const [phase,setPhase]=useState<"welcome"|"live"|"done">("welcome");
 const [name,setName]=useState("");const [email,setEmail]=useState("");const [consent,setConsent]=useState(false);
 const [ri,setRi]=useState(0);const [qi,setQi]=useState(0);const [ans,setAns]=useState("");const [busy,setBusy]=useState(false);
 const [results,setResults]=useState<{round:string;score:number;bar:number;pass:boolean;answers:{q:string;a:string;score:number}[]}[]>([]);
 const [cur,setCur]=useState<{q:string;a:string;score:number}[]>([]);const [left,setLeft]=useState(120);
 const [focusLoss,setFocusLoss]=useState(0);const [pastes,setPastes]=useState(0);const busyRef=useRef(false);
 const ac=useAntiCheat(!!run&&phase==="live");
 useEffect(()=>{if(run&&phase==="live"&&ac.failed)setPhase("done");},[ac.failed,phase,run]);
 useEffect(()=>{const q=new URLSearchParams(location.search);const c=q.get("custom");
  if(c){const d=dec(c);if(d&&d.rounds.length){setRun(d);setCfg(d);}}
  const onVis=()=>{if(document.hidden)setFocusLoss(n=>n+1)};document.addEventListener("visibilitychange",onVis);
  return()=>document.removeEventListener("visibilitychange",onVis);},[]);
 const rounds=run?run.rounds:cfg.rounds;const round=rounds[Math.min(ri,rounds.length-1)];
 const question=round?round.questions[Math.min(qi,round.questions.length-1)]:"";
 useEffect(()=>{if(run&&phase==="live")setLeft(run.perQ);},[run,phase,ri,qi]);
 useEffect(()=>{if(!run||phase!=="live")return;const t=setInterval(()=>setLeft(s=>{if(s<=1){clearInterval(t);submit();return 0;}return s-1;}),1000);return()=>clearInterval(t);},[run,phase,ri,qi,ans]); // eslint-disable-line
 function upd(i:number,p:Partial<CR>){setCfg(c=>({...c,rounds:c.rounds.map((r,j)=>j===i?{...r,...p}:r)}));}
 function move(i:number,d:number){setCfg(c=>{const rs=[...c.rounds];const j=i+d;if(j<0||j>=rs.length)return c;[rs[i],rs[j]]=[rs[j],rs[i]];return {...c,rounds:rs};});}
 function valid(){return cfg.company.trim()&&cfg.role.trim()&&cfg.rounds.length>0&&cfg.rounds.every(r=>r.name.trim()&&r.questions.some(q=>q.trim()));}
 async function copyLink(){if(!valid()){setMsg("Company, role and at least one question per round are required.");return;}
  const u=new URL(location.href);u.search="";u.searchParams.set("custom",enc(cfg));u.hash="builder";
  try{await navigator.clipboard.writeText(u.toString());setMsg(`Candidate link copied (${u.toString().length} chars). Every candidate receives the identical ${cfg.company} structure — rounds, questions and pass bars exactly as defined.`);}
  catch{setMsg(u.toString());}}
 function downloadKit(){const md=`# ${cfg.company} — Custom Interview Structure\nRole: ${cfg.role} · Level: ${cfg.level} · ${cfg.perQ}s per question (auto-submit)\n\n${cfg.rounds.map((r,i)=>`## Round ${i+1}: ${r.name} (${r.type}) — ${r.minutes} min — pass ≥ ${r.pass}/100\nFocus: ${r.focus||"-"}\n${r.questions.filter(q=>q.trim()).map((q,j)=>`${j+1}. ${q}`).join("\n")}`).join("\n\n")}\n\nShare link encodes this exact structure. Scoring: transparent deterministic rubric. Generated by AI Interview OS.`;
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([md],{type:"text/markdown"}));a.download="custom-interview-structure.md";a.click();}
 async function score(a:string,q:string){try{const r=await fetch("/api/interview",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"score",answer:a,question:q})});const d=await r.json();return d.score??0;}catch{return 0;}}
 async function submit(){if(!run||busyRef.current||phase!=="live")return;busyRef.current=true;setBusy(true);
  const sc=await score(ans,question);const next=[...cur,{q:question,a:ans,score:sc}];setAns("");
  if(qi<round.questions.length-1){setCur(next);setQi(qi+1);}
  else{const avg=Math.round(next.reduce((n,x)=>n+x.score,0)/next.length);
   const res={round:round.name,score:avg,bar:round.pass,pass:avg>=round.pass,answers:next};
   const all=[...results,res];setResults(all);setCur([]);setQi(0);
   if(!res.pass||ri>=rounds.length-1)setPhase("done");else setRi(ri+1);}
  busyRef.current=false;setBusy(false);}
 const avgAll=results.length?Math.round(results.reduce((n,r)=>n+r.score,0)/results.length):0;
 const cleared=!!run&&results.length===rounds.length&&results.every(r=>r.pass);
 function packet(){if(!run)return "";return `# ${run.company} Custom Interview — Decision Packet\nCandidate: ${name} <${email}>\nRole: ${run.role} · Level: ${run.level}\nVerdict: ${ac.failed?"Integrity fail — terminated for anti-cheating violations":cleared?(avgAll>=85?"Strong hire":avgAll>=75?"Hire":"Hire-leaning"):"Not yet — did not clear"} · Overall ${avgAll}/100 · Cleared ${results.filter(r=>r.pass).length}/${rounds.length}\nIntegrity: ${focusLoss} tab switches · ${pastes} pastes\n${acPacketLines(ac)}\n\n${results.map(r=>`### ${r.round} — ${r.score}/100 (bar ${r.bar}) — ${r.pass?"PASS":"FAIL"}\n${r.answers.map(a=>`- Q: ${a.q}\n  Score ${a.score}/100 · A: ${a.a||"(no answer)"}`).join("\n")}`).join("\n\n")}\n\nCustom structure defined by the hiring team. Generated by AI Interview OS.`;}
 if(run)return <div className="card wide" id="builder"><p className="eyebrow">Custom Interview · {run.company}</p>
  <h2>{run.company} — {run.role} Interview</h2>
  {phase==="welcome"&&<><p className="muted">This loop was designed by the {run.company} hiring team: {rounds.length} rounds ({rounds.map(r=>r.name).join(" → ")}), {run.level}, {run.perQ}s per question with auto-submit. Pass each round at its bar to advance. Fully automatic — no human interviewer.</p>
   <div className="row"><div><label>Full name</label><input value={name} onChange={e=>setName(e.target.value)}/></div>
   <div><label>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></div></div>
   <label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I consent to an automated, rubric-scored interview with anti-cheating enforcement (blocked paste/copy, recorded tab switches/fullscreen exits, optional camera checks — nothing recorded or uploaded). {AC_MAX_MAJOR} major violations end the interview.</label>
   <button disabled={!name.trim()||!email.includes("@")||!consent} onClick={()=>{ac.reset();document.documentElement.requestFullscreen?.().catch(()=>{});setPhase("live");}}>Begin {run.company} interview</button>
   <button className="ghost" onClick={()=>setRun(null)}>Edit this structure instead</button></>}
  {(phase==="welcome"||phase==="live")&&<CameraProctor active={phase==="live"} onEvent={ac.record}/>}
  {phase==="live"&&round&&<><IntegrityPanel ac={ac}/><p className="muted">Round {ri+1}/{rounds.length}: <b>{round.name}</b> ({round.type}) · Question {qi+1}/{round.questions.length} · Time left <b>{Math.floor(left/60)}:{String(left%60).padStart(2,"0")}</b> · Pass bar {round.pass}/100</p>
   <div className="bar"><i style={{width:(ri/rounds.length*100)+"%"}}/></div>
   <h3>{question}</h3>{round.focus&&<p className="muted">{round.focus}</p>}
   <label>Your answer</label><textarea value={ans} onChange={e=>{ac.checkInsert(ans,e.target.value);setAns(e.target.value);}} placeholder="Result first → approach → trade-off → metric..."/>
   <button disabled={busy} onClick={submit}>{busy?"Scoring…":"Submit answer"}</button>
   <p className="muted">Violations are listed in the final packet.</p></>}
  {phase==="done"&&<><h3>Decision: {ac.failed?"Integrity fail — terminated for anti-cheating violations":cleared?(avgAll>=85?"Strong hire":avgAll>=75?"Hire":"Hire-leaning"):"Not yet — did not clear the loop"}</h3>
   <div className="score">{avgAll}/100</div>
   <p>{name} · {run.role} @ {run.company} · Cleared {results.filter(r=>r.pass).length}/{rounds.length} rounds · Integrity {ac.score}/100 · {ac.status} · {ac.major} major / {ac.minor} minor violations</p>
   {results.map(r=><p key={r.round}><b>{r.round}</b> — {r.score}/100 (bar {r.bar}) — <b>{r.pass?"PASS":"FAIL"}</b></p>)}
   <button onClick={()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([packet()],{type:"text/markdown"}));a.download="custom-interview-packet.md";a.click();}}>Download decision packet</button>
   <button className="ghost" onClick={async()=>{try{await navigator.clipboard.writeText(packet());setMsg("Packet copied for the hiring team.");}catch{setMsg("Copy failed — download instead.");}}}>Copy packet</button>
   {msg&&<p className="muted" role="status">{msg}</p>}</>}
 </div>;
 return <div className="card wide" id="builder"><p className="eyebrow">Company Interview Builder</p>
 <h2>Define the Interview Structure</h2>
 <p className="muted">Design the exact loop: company DSA questions, system-design prompts and role questions, with minutes and a pass bar for every round. One link delivers the identical structure to every candidate and runs it end to end — timers, scoring, pass/fail gates and a decision packet.</p>
 <div className="row"><div><label>Company name</label><input value={cfg.company} onChange={e=>setCfg({...cfg,company:e.target.value})} placeholder="e.g. Google"/></div>
 <div><label>Role being hired</label><input value={cfg.role} onChange={e=>setCfg({...cfg,role:e.target.value})} placeholder="e.g. Frontend Engineer"/></div></div>
 <div className="row"><div><label>Level</label><select value={cfg.level} onChange={e=>setCfg({...cfg,level:e.target.value})}>{LEVELS.map(l=><option key={l}>{l}</option>)}</select></div>
 <div><label>Seconds per question (auto-submit)</label><select value={cfg.perQ} onChange={e=>setCfg({...cfg,perQ:Number(e.target.value)})}><option value={60}>60</option><option value={120}>120</option><option value={180}>180</option><option value={300}>300</option></select></div></div>
 <p className="muted">Start from a template, then edit every round and question:</p>
 <div className="checks">{ROLES.map(r=><button key={r.id} className="ghost" onClick={()=>{setCfg(c=>({...c,role:r.name,rounds:fromRole(r.id)}));setMsg(r.name+" template loaded. Edit rounds and questions to match the bar.");}}>{r.name}</button>)}
 <button className="ghost" onClick={()=>setCfg(c=>({...c,rounds:[blank("HR / Recruiter Screen"),blank("DSA Coding"),blank("System Design"),blank("HR Final + Compensation")]}))}>Blank FAANG loop</button></div>
 {cfg.rounds.map((r,i)=><div key={r.id} style={{border:"1px solid #e2e8f0",borderRadius:12,padding:14,margin:"12px 0"}}>
  <p className="muted" style={{marginTop:0}}>Round {i+1} of {cfg.rounds.length}</p>
  <div className="row"><div><label>Round type</label><select value={TYPES.includes(r.type)?r.type:"Custom Round"} onChange={e=>upd(i,{type:e.target.value,name:e.target.value})}>{TYPES.map(t=><option key={t}>{t}</option>)}</select></div>
  <div><label>Round name (shown to candidate)</label><input value={r.name} onChange={e=>upd(i,{name:e.target.value})}/></div></div>
  <div className="row"><div><label>Minutes</label><input type="number" min={5} max={240} value={r.minutes} onChange={e=>upd(i,{minutes:Number(e.target.value)||45})}/></div>
  <div><label>Pass bar /100</label><input type="number" min={0} max={100} value={r.pass} onChange={e=>upd(i,{pass:Math.min(100,Math.max(0,Number(e.target.value)||0))})}/></div></div>
  <label>Focus / instructions for candidate</label><input value={r.focus} onChange={e=>upd(i,{focus:e.target.value})} placeholder="e.g. Prove complexity; discuss trade-offs"/>
  <label>Questions — one per line (DSA / system-design / role)</label>
  <textarea value={r.questions.join("\n")} onChange={e=>upd(i,{questions:e.target.value.split("\n")})} placeholder={"Design a multi-region rate limiter for 10M requests/minute...\nImplement LFU cache in O(1)..."} style={{minHeight:110}}/>
  <button className="ghost" onClick={()=>move(i,-1)} disabled={i===0}>Move up</button>
  <button className="ghost" onClick={()=>move(i,1)} disabled={i===cfg.rounds.length-1}>Move down</button>
  <button className="ghost" onClick={()=>setCfg(c=>({...c,rounds:[...c.rounds.slice(0,i+1),{...r,id:nid(),name:r.name+" (copy)"},...c.rounds.slice(i+1)]}))}>Duplicate</button>
  <button className="ghost" onClick={()=>setCfg(c=>({...c,rounds:c.rounds.filter((_,j)=>j!==i)}))} disabled={cfg.rounds.length===1}>Delete round</button>
 </div>)}
 <button className="ghost" onClick={()=>setCfg(c=>({...c,rounds:[...c.rounds,blank()]}))}>Add round</button>
 <p><b>Preview:</b> {cfg.company||"Company"} · {cfg.role||"Role"} · {cfg.level} · {cfg.rounds.length} rounds · {cfg.rounds.reduce((n,r)=>n+r.questions.filter(q=>q.trim()).length,0)} questions</p>
 <p className="muted">{cfg.rounds.map(r=>`${r.name} (≥${r.pass})`).join(" → ")}</p>
 <button onClick={copyLink}>Copy candidate link</button>
 <button className="ghost" onClick={()=>{if(valid()){setRun(cfg);setPhase("welcome");setResults([]);setRi(0);setQi(0);}else setMsg("Company, role and at least one question per round are required.");}}>Preview as candidate</button>
 <button className="ghost" onClick={downloadKit}>Download structure kit</button>
 {msg&&<p className="muted" role="status">{msg}</p>}
 </div>;
}
