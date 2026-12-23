"use client";
import {useEffect,useRef,useState} from "react";
import {ROLES} from "@/lib/roles";
import {COMPANIES} from "@/lib/advanced";
import {useAntiCheat,IntegrityPanel,CameraProctor,acPacketLines,AC_MAX_MAJOR} from "./anticheat";
type Res={round:string;score:number;bar:number;pass:boolean;answers:{q:string;a:string;score:number;secs:number}[]};
const LEVELS=["SDE-1 / Entry","SDE-2 / Mid-level","Senior / Staff-track","Principal / Leadership"];
const barFor=(l:string)=>l.startsWith("SDE-1")?60:l.startsWith("SDE-2")?70:l.startsWith("Senior")?78:85;
export default function Autonomous(){
 const [roleId,setRoleId]=useState("fullstack");const [company,setCompany]=useState("Google");const [level,setLevel]=useState(LEVELS[1]);
 const [phase,setPhase]=useState<"setup"|"welcome"|"live"|"done">("setup");
 const [name,setName]=useState("");const [email,setEmail]=useState("");const [consent,setConsent]=useState(false);
 const [ri,setRi]=useState(0);const [qi,setQi]=useState(0);const [ans,setAns]=useState("");const [results,setResults]=useState<Res[]>([]);
 const [cur,setCur]=useState<{q:string;a:string;score:number;secs:number}[]>([]);const [followUp,setFollowUp]=useState<string|null>(null);
 const [left,setLeft]=useState(120);const [perQ,setPerQ]=useState(120);const [voice,setVoice]=useState(true);
 const [focusLoss,setFocusLoss]=useState(0);const [pastes,setPastes]=useState(0);const [busy,setBusy]=useState(false);const [copied,setCopied]=useState("");
 const startedAt=useRef(Date.now());const busyRef=useRef(false);
 const ac=useAntiCheat(phase==="live");
 useEffect(()=>{if(phase==="live"&&ac.failed){setPhase("done");localStorage.removeItem("aios-auto");if("speechSynthesis" in window)speechSynthesis.cancel();}},[ac.failed,phase]);
 const role=ROLES.find(r=>r.id===roleId)||ROLES[2];const rounds=role.rounds;const round=rounds[Math.min(ri,rounds.length-1)];
 const question=followUp||round.questions[Math.min(qi,round.questions.length-1)];
 useEffect(()=>{const q=new URLSearchParams(location.search);
  if(q.get("role")&&ROLES.some(r=>r.id===q.get("role")))setRoleId(q.get("role")!);
  if(q.get("company"))setCompany(q.get("company")!);if(q.get("level")&&LEVELS.includes(q.get("level")!))setLevel(q.get("level")!);
  if(q.get("auto")==="1")setPhase("welcome");
  try{const s=JSON.parse(localStorage.getItem("aios-auto")||"null");if(s&&s.phase==="live"){setRoleId(s.roleId);setCompany(s.company);setLevel(s.level);setName(s.name);setEmail(s.email);setRi(s.ri);setQi(s.qi);setResults(s.results);setCur(s.cur);setFocusLoss(s.focusLoss||0);setPastes(s.pastes||0);if(Array.isArray(s.acEvents))ac.setEvents(s.acEvents);setPhase("live");}}catch{}
  const onVis=()=>{if(document.hidden)setFocusLoss(n=>n+1)};document.addEventListener("visibilitychange",onVis);
  return()=>document.removeEventListener("visibilitychange",onVis);},[]);
 useEffect(()=>{if(phase==="live")localStorage.setItem("aios-auto",JSON.stringify({phase,roleId,company,level,name,email,ri,qi,results,cur,focusLoss,pastes,acEvents:ac.events}));},[phase,ri,qi,results,cur,focusLoss,pastes,ac.events]); // eslint-disable-line
 useEffect(()=>{if(phase!=="live")return;setLeft(perQ);startedAt.current=Date.now();
  if(voice&&"speechSynthesis" in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(question));}
 },[phase,ri,qi,followUp]); // eslint-disable-line
 useEffect(()=>{if(phase!=="live")return;const t=setInterval(()=>setLeft(s=>{if(s<=1){clearInterval(t);submit(true);return 0;}return s-1;}),1000);return()=>clearInterval(t);},[phase,ri,qi,followUp,ans]); // eslint-disable-line
 async function score(a:string,q:string){try{const r=await fetch("/api/interview",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"score",answer:a,question:q})});const d=await r.json();return d.score??0;}catch{return 0;}}
 async function submit(auto=false){if(busyRef.current||phase!=="live")return;busyRef.current=true;setBusy(true);
  const secs=Math.round((Date.now()-startedAt.current)/1000);const sc=await score(ans,question);
  const entry={q:question,a:ans,score:sc,secs};const nextCur=[...cur,entry];setAns("");
  const isLastQ=!followUp&&qi>=round.questions.length-1;
  if(!followUp&&!isLastQ){setCur(nextCur);setQi(qi+1);}
  else if(!followUp&&isLastQ){const avg=nextCur.reduce((n,x)=>n+x.score,0)/nextCur.length;
   setCur(nextCur);setFollowUp(avg>=round.pass?`Strong round so far. Harder follow-up: what would break first in your approach at 10x scale, and how would you prove it with a metric?`:`Let us probe deeper: give one concrete example with numbers that proves your ${round.name} answer, including the trade-off you rejected.`);}
  else{const bar=Math.max(round.pass,barFor(level)-5);const avg=Math.round(nextCur.reduce((n,x)=>n+x.score,0)/nextCur.length);
   const res:Res={round:round.name,score:avg,bar,pass:avg>=bar,answers:nextCur};const all=[...results,res];setResults(all);setCur([]);setFollowUp(null);setQi(0);
   if(!res.pass||ri>=rounds.length-1){setPhase("done");localStorage.removeItem("aios-auto");if("speechSynthesis" in window)speechSynthesis.cancel();}
   else setRi(ri+1);}
  busyRef.current=false;setBusy(false);}
 function listen(){const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;if(!SR){alert("Voice input not supported in this browser. Type your answer.");return;}const r=new SR();r.lang="en-IN";r.onresult=(e:any)=>setAns(e.results[0][0].transcript);r.start();}
 async function copyLink(){const u=new URL(location.href);u.search="";u.searchParams.set("auto","1");u.searchParams.set("role",roleId);u.searchParams.set("company",company);u.searchParams.set("level",level);u.hash="autonomous";
  try{await navigator.clipboard.writeText(u.toString());setCopied("Candidate link copied. The interview runs end to end: questions, timing, follow-ups, scoring, gates and the decision packet are automatic.");}catch{setCopied(u.toString());}}
 const avgAll=results.length?Math.round(results.reduce((n,r)=>n+r.score,0)/results.length):0;
 const cleared=results.length===rounds.length&&results.every(r=>r.pass);
 const verdict=ac.failed?"Integrity fail — terminated for anti-cheating violations":cleared?(avgAll>=85?"Strong hire":avgAll>=75?"Hire":"Hire-leaning"):"Not yet — did not clear the loop";
 function packet(){return `# Autonomous Interview Decision Packet\nCandidate: ${name} <${email}>\nRole: ${role.name} · Company bar: ${company} · Level: ${level}\nVerdict: ${verdict} · Overall: ${avgAll}/100 · Rounds cleared: ${results.filter(r=>r.pass).length}/${rounds.length}\nIntegrity: ${focusLoss} tab switches · ${pastes} paste events\n${acPacketLines(ac)}\n\n## Round by round\n${results.map(r=>`### ${r.round} — ${r.score}/100 (bar ${r.bar}) — ${r.pass?"PASS":"FAIL"}\n${r.answers.map(a=>`- Q: ${a.q}\n  Score ${a.score}/100 in ${a.secs}s · A: ${a.a||"(no answer)"}`).join("\n")}`).join("\n\n")}\n\nDecision rule: pass every round at/above bar to advance. Scoring uses a transparent deterministic rubric — every score traceable to weighted dimensions. Generated by AI Interview OS.`;}
 function download(){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([packet()],{type:"text/markdown"}));a.download="interview-decision-packet.md";a.click();}
 async function copySummary(){try{await navigator.clipboard.writeText(packet());setCopied("Decision packet copied.");}catch{setCopied("Copy failed — download the packet instead.");}}
 return <div className="card wide" id="autonomous"><p className="eyebrow">Autonomous Mode · No Human Interviewer</p>
 <h2>End-to-End Autonomous Interview</h2>
 <p className="muted">Set role, company bar and level. One link conducts the entire loop — welcome and consent, every round in sequence, spoken questions, timers with auto-submit, adaptive follow-ups, rubric scoring, pass/fail gates, integrity signals and a final decision packet. Candidates who pass every round advance; anyone below bar stops at that round with scored feedback.</p>
 {phase==="setup"&&<><div className="row">
  <div><label>Role</label><select value={roleId} onChange={e=>setRoleId(e.target.value)}>{ROLES.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
  <div><label>Company bar</label><select value={company} onChange={e=>setCompany(e.target.value)}>{COMPANIES.map(c=><option key={c.name}>{c.name}</option>)}</select></div></div>
  <div className="row"><div><label>Level</label><select value={level} onChange={e=>setLevel(e.target.value)}>{LEVELS.map(l=><option key={l}>{l}</option>)}</select></div>
  <div><label>Seconds per question (auto-submit)</label><select value={perQ} onChange={e=>setPerQ(Number(e.target.value))}><option value={60}>60</option><option value={120}>120</option><option value={180}>180</option></select></div></div>
  <p className="muted">{role.name} loop: {rounds.map(r=>r.name).join(" → ")} · pass bar {Math.max(60,barFor(level)-5)}+ per round at {level}.</p>
  <button onClick={copyLink}>Copy autonomous candidate link</button>
  <button className="ghost" onClick={()=>setPhase("welcome")}>Start here as candidate</button>
  {copied&&<p className="muted" role="status">{copied}</p>}</>}
 {phase==="welcome"&&<><h3>Welcome — {role.name} interview ({company} bar · {level})</h3>
  <p className="muted">{rounds.length} rounds, fully automatic. Each question is spoken (optional) and timed at {perQ}s; time out auto-submits. Answer by voice or typing. Pass each round to unlock the next. Anti-cheating is enforced: paste/copy/devtools blocked, tab switches and fullscreen exits recorded, {AC_MAX_MAJOR} major violations end the interview as an integrity fail. Progress auto-saves on this device.</p>
  <div className="row"><div><label>Full name</label><input value={name} onChange={e=>setName(e.target.value)}/></div>
  <div><label>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></div></div>
  <label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I consent to an automated, rubric-scored interview with anti-cheating enforcement (blocked paste/copy, recorded tab switches/fullscreen exits, optional camera checks — nothing recorded or uploaded).</label>
  <label><input type="checkbox" checked={voice} onChange={e=>setVoice(e.target.checked)}/> Speak questions aloud</label>
  <button disabled={!name.trim()||!email.includes("@")||!consent} onClick={()=>{setResults([]);setCur([]);setRi(0);setQi(0);setFollowUp(null);setFocusLoss(0);setPastes(0);ac.reset();document.documentElement.requestFullscreen?.().catch(()=>{});setPhase("live");}}>Begin autonomous interview</button></>}
 {(phase==="welcome"||phase==="live")&&<CameraProctor active={phase==="live"} onEvent={ac.record}/>}
 {phase==="live"&&<><IntegrityPanel ac={ac}/><p className="muted">Round {ri+1}/{rounds.length}: <b>{round.name}</b> · {followUp?"Adaptive follow-up":`Question ${qi+1}/${round.questions.length}`} · Time left <b>{Math.floor(left/60)}:{String(left%60).padStart(2,"0")}</b> · Cleared {results.filter(r=>r.pass).length} rounds</p>
  <div className="bar"><i style={{width:((ri)/rounds.length*100)+"%"}}/></div>
  <h3>{question}</h3><p className="muted">{round.focus} · Pass bar {Math.max(round.pass,barFor(level)-5)}/100</p>
  <label>Your answer (result first, proof, metric)</label>
  <textarea value={ans} onChange={e=>{ac.checkInsert(ans,e.target.value);setAns(e.target.value);}} placeholder="Situation → Action → Trade-off → Result with metric..."/>
  <button disabled={busy} onClick={()=>submit()}>{busy?"Scoring…":"Submit answer"}</button>
  <button className="ghost" onClick={listen}>Speak answer</button>
  <button className="ghost" onClick={()=>{if("speechSynthesis" in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(question));}}}>Repeat question</button>
  <p className="muted">Progress auto-saved — refresh resumes here. Violations are listed in the final packet.</p></>}
 {phase==="done"&&<><h3>Decision: {verdict}</h3><div className="score">{avgAll}/100</div>
  <p>{name} · {role.name} · {company} bar · {level} · Cleared {results.filter(r=>r.pass).length}/{rounds.length} rounds · Integrity {ac.score}/100 · {ac.status} · {ac.major} major / {ac.minor} minor violations</p>
  {results.map(r=><p key={r.round}><b>{r.round}</b> — {r.score}/100 (bar {r.bar}) — <b>{r.pass?"PASS":"FAIL"}</b></p>)}
  {!cleared&&results.length<rounds.length&&<p className="muted">Gate enforced: the loop ends at the first round below bar. The feedback identifies the exact gap.</p>}
  <button onClick={download}>Download decision packet</button>
  <button className="ghost" onClick={copySummary}>Copy packet for hiring team</button>
  <button className="ghost" onClick={()=>{setPhase("setup");setResults([]);setRi(0);}}>New interview</button>
  {copied&&<p className="muted" role="status">{copied}</p>}</>}
 </div>;
}
