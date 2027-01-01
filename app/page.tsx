"use client";
import {useEffect,useRef,useState} from "react";
import {COMPANIES,PROBLEMS,SCENARIOS,capacity} from "@/lib/advanced";
import {ROUNDS} from "@/lib/rounds";
import {ROLES} from "@/lib/roles";
import {deepFor,DEEP_QUESTION_COUNT,DEEP_CODING_COUNT} from "@/lib/role-deep";
import Autonomous from "./autonomous";
import Builder from "./builder";
import Enterprise from "./enterprise";
const SAMPLE_RESUME="Amna Khan, Full-Stack Software Engineer, 3 years. React Next.js TypeScript Node.js Python FastAPI PostgreSQL Redis Kafka Docker Kubernetes AWS GraphQL Microservices RAG Vector Database LangChain LangGraph MCP System Design. Built production products used by 500+ users across 35+ countries, cut bundle 40%, load time 50%.";
const SAMPLE_JD="Full-Stack Engineer: React, Next.js, TypeScript, Node.js, PostgreSQL, Redis, GraphQL, Microservices, Kafka, Docker, Kubernetes, AWS, RAG, LangChain, LangGraph, MCP, System Design, Testing, CI/CD.";
const COMPONENTS=["Load Balancer","API Gateway","Auth","PostgreSQL","Redis Cache","Kafka Queue","Object Storage","CDN","Rate Limiter","Observability","Database Sharding","Read Replicas","Search Index","WebSockets","Distributed Lock"];
const eq=(a:any,b:any)=>JSON.stringify(a)===JSON.stringify(b);
export default function Home(){
 const [resume,setResume]=useState(SAMPLE_RESUME);const [jd,setJd]=useState(SAMPLE_JD);const [role,setRole]=useState("Full-Stack Engineer");const [company,setCompany]=useState("Google");
 const [data,setData]=useState<any>(null);const [qi,setQi]=useState(0);const [answer,setAnswer]=useState("");const [feedback,setFeedback]=useState<any>(null);
 const [prob,setProb]=useState(PROBLEMS[0]);const [code,setCode]=useState(PROBLEMS[0].starter);const [out,setOut]=useState("");
 const [scenario,setScenario]=useState(SCENARIOS[0]);const [picked,setPicked]=useState<string[]>([]);
 const [ragQ,setRagQ]=useState("How does RAG work?");const [rag,setRag]=useState<any>(null);const [history,setHistory]=useState<any[]>([]);
 const [story,setStory]=useState("");const [star,setStar]=useState<any>(null);
 const [expected,setExpected]=useState("");const [script,setScript]=useState<string[]>([]);
 const [dau,setDau]=useState(10000000);const [acts,setActs]=useState(20);
 const [seconds,setSeconds]=useState(0);const timer=useRef<any>(null);
 const [mode,setMode]=useState<"candidate"|"hiring">("candidate");const [level,setLevel]=useState("SDE-2 / Mid-level");const [focusLoss,setFocusLoss]=useState(0);const [copied,setCopied]=useState("");
 const [loopRole,setLoopRole]=useState(ROLES[2]);const [deepQ,setDeepQ]=useState("");const [deepAns,setDeepAns]=useState("");const [deepFb,setDeepFb]=useState<any>(null);const [deepProbId,setDeepProbId]=useState("");const [deepCode,setDeepCode]=useState("");const [deepOut,setDeepOut]=useState("");const LOOP=loopRole.rounds;const [roundIdx,setRoundIdx]=useState(0);const [roundQ,setRoundQ]=useState(0);const [roundAns,setRoundAns]=useState("");const [roundFb,setRoundFb]=useState<any>(null);const [passed,setPassed]=useState<Record<string,number>>({});
 useEffect(()=>{try{setPassed(JSON.parse(localStorage.getItem("aios-role-rounds")||"{}"))}catch{}
  const q=new URLSearchParams(location.search);const r=ROLES.find(x=>x.id===q.get("role"));if(r){setLoopRole(r);setRole(r.name);}
  if(q.get("company"))setCompany(q.get("company")!);if(q.get("level"))setLevel(q.get("level")!);if(q.get("mode")==="hiring")setMode("hiring");
  const onVis=()=>{if(document.hidden)setFocusLoss(n=>n+1)};document.addEventListener("visibilitychange",onVis);return()=>document.removeEventListener("visibilitychange",onVis);},[]);
 async function scoreRound(){const r=LOOP[roundIdx];const d=await post({action:"score",answer:roundAns,question:r.questions[roundQ]});setRoundFb(d);
  if(d.score>=r.pass){const k=loopRole.id+":"+r.id;const np={...passed,[k]:Math.max(passed[k]||0,d.score)};setPassed(np);localStorage.setItem("aios-role-rounds",JSON.stringify(np));}}
 const deep=deepFor(loopRole.id);const deepProb=deep.coding.find(c=>c.id===deepProbId)||deep.coding[0];
 async function scoreDeep(){if(!deepQ)return;setDeepFb(await post({action:"score",answer:deepAns,question:deepQ}));}
 function runDeepTests(){if(!deepProb)return;try{const fn=new Function((deepCode||deepProb.starter)+";return "+deepProb.fn+";")();
   const lines=deepProb.tests.map((t:any,i:number)=>{let got;try{got=fn(...JSON.parse(JSON.stringify(t.args)));}catch(e:any){return `Test ${i+1}: ERROR ${e.message}`;}
    return `Test ${i+1}: ${eq(got,t.expected)?"PASS":"FAIL"}  expected ${JSON.stringify(t.expected)}  got ${JSON.stringify(got)}`;});
   setDeepOut(lines.join("\n")+"\n"+(lines.every((l:string)=>l.includes("PASS"))?"All tests passed — now explain complexity + follow-up out loud.":"Fix the failing case, then re-run."));
  }catch(e:any){setDeepOut("Error: "+e.message);}}
 useEffect(()=>{try{setHistory(JSON.parse(localStorage.getItem("aios-history")||"[]"))}catch{}},[]);
 useEffect(()=>{analyze();},[]); // eslint-disable-line
 async function post(body:any){const {postInterview}=await import("@/lib/client-api");return postInterview(body);}
 async function analyze(){try{const d=await post({resume,jd,role,company});setData(d);setQi(0);setFeedback(null);}catch{alert("Analysis could not complete. Run it again.");}}
 const allQ=data?[...data.questions,...data.behavioral]:[];
 async function evaluate(){const q=allQ[qi]||"Tell me about yourself";const d=await post({action:"score",answer,question:q});setFeedback(d);
  const h=[{date:new Date().toLocaleString(),score:d.score,role,company},...history].slice(0,10);setHistory(h);localStorage.setItem("aios-history",JSON.stringify(h));}
 function runTests(){try{const fn=new Function(code+";return "+prob.fn+";")();
   const lines=prob.tests.map((t:any,i:number)=>{let got;try{got=fn(...JSON.parse(JSON.stringify(t.args)));}catch(e:any){return `Test ${i+1}: ERROR ${e.message}`;}
    return `Test ${i+1}: ${eq(got,t.expected)?"PASS":"FAIL"}  expected ${JSON.stringify(t.expected)}  got ${JSON.stringify(got)}`;});
   setOut(lines.join("\n")+"\n"+(lines.every((l:string)=>l.includes("PASS"))?"All tests passed — now explain time/space complexity out loud.":"Fix the failing case, then re-run."));
  }catch(e:any){setOut("Error: "+e.message);}}
 function speak(){const q=allQ[qi];if(q&&"speechSynthesis" in window)speechSynthesis.speak(new SpeechSynthesisUtterance(q));}
 function listen(){const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;if(!SR){alert("Voice input not supported in this browser. Type your answer.");return;}const r=new SR();r.lang="en-IN";r.onresult=(e:any)=>setAnswer(e.results[0][0].transcript);r.start();}
 async function searchRag(){try{const r=await fetch("/api/rag?q="+encodeURIComponent(ragQ));if(!r.ok)throw new Error();setRag(await r.json());}catch{const {clientRag}=await import("@/lib/client-api");setRag(clientRag(ragQ));}}
 function toggleTimer(){if(timer.current){clearInterval(timer.current);timer.current=null;}else{timer.current=setInterval(()=>setSeconds(s=>s+1),1000);}}
 function downloadReport(){if(!data)return;const md=`# AI Interview OS Report\nRole: ${role} @ ${company}\nMatch: ${data.match}% — ${data.verdict}\nMatched: ${data.matched.join(", ")}\nGaps: ${data.gaps.join(", ")||"none"}\n\n## Rounds\n${data.plan.rounds.map((r:any)=>`- ${r.round} (${r.minutes} min): ${r.prep}`).join("\n")}\n\n## 7/30/90 Plan\n${data.learning.map((l:any)=>`### ${l.when}\n${l.items.map((i:string)=>"- "+i).join("\n")}`).join("\n")}\n\nGenerated by AI Interview OS. Structured interviews. Clear decisions.`;
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([md],{type:"text/markdown"}));a.download="interview-report.md";a.click();}
 const levelBar=level.startsWith("SDE-1")?60:level.startsWith("SDE-2")?70:level.startsWith("Senior")?78:85;
 const loopPassed=LOOP.filter(r=>passed[loopRole.id+":"+r.id]!==undefined).length;
 const readiness=Math.round(((data?.match||0)*0.4)+((LOOP.length?loopPassed/LOOP.length*100:0)*0.35)+((history.length?history.reduce((n,h)=>n+h.score,0)/history.length:0)*0.25));
 const nextAction=!data?"Run screening analysis":data.gaps.length?`Close top gap: ${data.gaps[0]}`:loopPassed<LOOP.length?`Continue ${loopRole.name} loop — round ${loopPassed+1} of ${LOOP.length}`:"Loop cleared — do a timed mock and export the scorecard";
 function kitText(){return `# Interview Kit — ${loopRole.name} (${level}) @ ${company}\n\n## Loop (${LOOP.length} rounds, pass bar ${levelBar}+ at this level)\n${LOOP.map((r,i)=>`${i+1}. ${r.name} — ${r.minutes} min — pass ≥ ${Math.max(r.pass,levelBar-5)}\n   Focus: ${r.focus}\n   Questions:\n${r.questions.map(q=>"   - "+q).join("\n")}`).join("\n")}\n\n## Role deep-dive bank (${loopRole.name})
${deep.topics.map(t=>`### ${t.topic}\n${t.questions.map(q=>"- "+q).join("\n")}`).join("\n")}
### Role coding challenges (runnable, with tests)
${deep.coding.map(c=>`- ${c.title} — ${c.pattern}, target ${c.target}. Follow-up: ${c.followUp}`).join("\n")}

## Scorecard rubric\n- Clarity 15% · Depth 25% · Proof / metrics 20% · Structure 15% · Relevance 15% · Communication 10%\n- Hire signal: every round at/above bar + no round below 60.\n\nGenerated by AI Interview OS. Scoring uses a transparent deterministic rubric — every score traceable to weighted dimensions.`;}
 async function copyKitLink(){const u=new URL(location.href);u.searchParams.set("role",loopRole.id);u.searchParams.set("company",company);u.searchParams.set("level",level);u.searchParams.set("mode",mode);
  try{await navigator.clipboard.writeText(u.toString());setCopied("Candidate link copied. The loop opens pre-configured.");}catch{setCopied(u.toString());}}
 function downloadKit(){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([kitText()],{type:"text/markdown"}));a.download="interview-kit.md";a.click();}
 const need=scenario.need;const designScore=Math.round(need.filter(n=>picked.includes(n)).length/need.length*100);
 const cap=capacity(dau,acts,2);
 const avg=history.length?Math.round(history.reduce((n,h)=>n+h.score,0)/history.length):0;
 return <main id="top">
  <nav className="nav"><a className="brand" href="#top">AI Interview OS</a><span className="navlinks"><a href="#interview">Interview</a><a href="#companies">For Companies</a><a href="#practice">Practice</a><a href="#results">Results</a></span><a href="https://github.com/AmnaKhan1323/ai-interview-os">GitHub</a></nav>
  <section className="hero"><span className="badge">Autonomous Structured Hiring</span>
  <h1>The entire interview loop. <span>Conducted end to end.</span></h1>
  <p className="sub">Screening, autonomous rounds for 18 tech roles, custom company structures, FAANG-hard DSA and system design — one rubric, enforced pass bars, one decision packet. Candidates advance by clearing the bar. Hiring teams define the structure and read the verdict.</p>
  <div className="modebar" role="tablist" aria-label="Workspace mode">
   <button className={mode==="candidate"?"":"ghost"} onClick={()=>setMode("candidate")}>For candidates</button>
   <button className={mode==="hiring"?"":"ghost"} onClick={()=>setMode("hiring")}>For hiring teams</button>
   <label className="inline">Level <select value={level} onChange={e=>setLevel(e.target.value)}><option>SDE-1 / Entry</option><option>SDE-2 / Mid-level</option><option>Senior / Staff-track</option><option>Principal / Leadership</option></select></label>
  </div>
  <p className="muted">{mode==="candidate"?"Candidate path: screening → role loop → live rounds → coaching → decision report. Each round unlocks only after the bar is cleared.":"Hiring path: set role, company bar and level, issue the candidate link, and evaluate every round on one rubric."} Pass bar at {level}: <b>{levelBar}/100</b>.</p>
  <div className="stats"><div><b>6</b><span>company playbooks</span></div><div><b>{PROBLEMS.length}</b><span>FAANG-hard coding problems + tests</span></div><div><b>{SCENARIOS.length}</b><span>advanced design scenarios</span></div><div><b>{ROLES.length}</b><span>tech roles, full loops</span></div><div><b>{DEEP_QUESTION_COUNT}</b><span>role deep-dive questions</span></div><div><b>{PROBLEMS.length+DEEP_CODING_COUNT}</b><span>coding problems with tests</span></div><div><b>30</b><span>2027 skills tracked</span></div></div>
  <a className="btn" href="#screening">Start screening</a><a className="btn ghost" href="#loop">Open interview loop</a><button className="ghost" onClick={downloadReport}>Download report</button>
  <div className="trust"><span>18 role loops</span><span>Custom company structures</span><span>Enforced pass/fail gates</span><span>Integrity signals</span><span>Exportable decision packet</span><span>Signed candidate links</span><span>Anti-cheating enforced</span><span>Proctoring signals</span><span>Fairness check</span></div>
  <p className="muted">Next.js • TypeScript • React • Node APIs • GraphQL • RAG • Python/FastAPI agent • LangGraph • MCP • Kafka • Docker • Kubernetes • AWS-ready infra</p></section>

  <section className="steps" aria-label="How it works">
   <div><b>01 · Screen</b><p>Resume + JD → match %, skill radar, exact gaps, company round plan.</p></div>
   <div><b>02 · Interview</b><p>18 role loops, pass-to-unlock rounds, voice mock, coding tests, design scoring.</p></div>
   <div><b>03 · Decide</b><p>6-dimension rubric, readiness score, downloadable report and interview kit.</p></div>
  </section>
  <section className="group" id="interview">
   <div className="group-head"><p className="eyebrow">01 · Interview</p><h2>Run the interview</h2><p className="muted">Autonomous end-to-end rounds and the full role loop — pass a round to unlock the next.</p></div>
   <div className="grid">
   <Autonomous/>
   <div className="card wide" id="loop"><p className="eyebrow">Interview Loop · All Rounds</p><h2>Full Interview Loop — {loopRole.name}</h2>
    <p className="muted">Pick any tech role — Frontend, Backend, Full-Stack, AI, ML, Data Science, Data Engineering, DevOps/SRE, QA/SDET, Mobile, Security, Cloud, Product, UX, Blockchain, Embedded, Game Dev and more. Every role gets its own full loop: HR Screen → role-specific OA/coding/deep-dive/design/debug rounds → Behavioral → Managerial → Bar Raiser → Director → HR Final. Pass a round to unlock the next. Progress saves per role on this device.</p>
    <div className="checks">{ROLES.map(rr=><button key={rr.id} className={rr.id===loopRole.id?"":"ghost"} onClick={()=>{setLoopRole(rr);setRole(rr.name);setRoundIdx(0);setRoundQ(0);setRoundAns("");setRoundFb(null);}}>{rr.name}</button>)}</div>
    <p><b>{loopRole.name}</b> · {loopRole.tagline}<br/>{loopRole.skills.map(sk=><span className="pill ok" key={sk}>{sk}</span>)}</p>
    <p className="muted">{LOOP.map(r=>r.name).join(" → ")}</p>
    <div className="checks">{LOOP.map((r,i)=>{const unlocked=i===0||passed[loopRole.id+":"+LOOP[i-1].id]!==undefined;return <button key={r.id} className={i===roundIdx?"":"ghost"} disabled={!unlocked} onClick={()=>{setRoundIdx(i);setRoundQ(0);setRoundAns("");setRoundFb(null);}}>{passed[loopRole.id+":"+r.id]!==undefined?"Passed · ":unlocked?"":"Locked · "}{r.name}{passed[loopRole.id+":"+r.id]!==undefined?` · ${passed[loopRole.id+":"+r.id]}`:""}</button>;})}</div>
    {(()=>{const r=LOOP[roundIdx];return <><h3>Round {roundIdx+1}/{LOOP.length}: {r.name} · {r.minutes} min · pass ≥ {r.pass}</h3>
    <p className="muted">{r.focus}</p><ul>{r.tips.map(t=><li key={t}>{t}</li>)}</ul>
    <p className="muted">Question {roundQ+1}/{r.questions.length}</p><h3>{r.questions[roundQ]}</h3>
    <label>Your answer (speak or type — result first, proof, metric)</label>
    <textarea value={roundAns} onChange={e=>setRoundAns(e.target.value)} placeholder="Situation → Action → Trade-off → Result with metric..."/>
    <button onClick={scoreRound}>Score this answer</button>
    <button className="ghost" onClick={()=>{setRoundQ(Math.min(roundQ+1,r.questions.length-1));setRoundAns("");setRoundFb(null);}}>Next question</button>
    {roundFb&&<><div className="score">{roundFb.score}/100</div>
    <p><b>{roundFb.score>=r.pass?"Round passed — next round unlocked.":"Below bar ("+r.pass+"). Review the feedback and re-run the round."}</b> · {roundFb.verdict}</p>
    <ul>{roundFb.tips.map((t:string)=><li key={t}>{t}</li>)}</ul></>}
    <p><b>{loopRole.name} loop progress: {LOOP.filter(r=>passed[loopRole.id+":"+r.id]!==undefined).length}/{LOOP.length} rounds passed</b>{LOOP.every(r=>passed[loopRole.id+":"+r.id]!==undefined)?" — Full loop cleared.":""}</p></>;})()}
   </div>
   </div>
  </section>
  <section className="group" id="companies">
   <div className="group-head"><p className="eyebrow">02 · For Companies</p><h2>Define your structure</h2><p className="muted">Build your exact rounds, questions and pass bars, then issue one candidate link.</p></div>
   <div className="grid">
   <Builder/>
   </div>
  </section>
  <section className="group" id="practice">
   <div className="group-head"><p className="eyebrow">03 · Practice</p><h2>Prepare every round</h2><p className="muted">Screening, role deep-dives, voice mock, coding tests and system design in one place.</p></div>
   <div className="grid">
   <div className="card wide" id="screening"><p className="eyebrow">Step 01 · Screening</p><h2>Resume + JD Analyzer</h2>
    <div className="row"><div><label>Role</label><input value={role} onChange={e=>setRole(e.target.value)}/></div>
    <div><label>Target company</label><select value={company} onChange={e=>setCompany(e.target.value)}>{COMPANIES.map(c=><option key={c.name}>{c.name}</option>)}</select></div></div>
    <div className="row"><div><label>Your resume text</label><textarea value={resume} onChange={e=>setResume(e.target.value)}/></div>
    <div><label>Job description</label><textarea value={jd} onChange={e=>setJd(e.target.value)}/></div></div>
    <button onClick={analyze}>Analyze match</button>
    {data&&<><div className="row"><div><div className="score">{data.match}%</div><div className="bar"><i style={{width:data.match+"%"}}/></div>
    <p><b>{data.verdict}</b></p><p className="muted">{data.plan.company} bar ≈ {data.plan.bar}% · {data.plan.focus}<br/>{data.plan.readiness}</p></div>
    <div>{data.radar.map((r:any)=><div key={r.name} className="radar"><span>{r.name}</span><div className="bar"><i style={{width:r.score+"%"}}/></div><b>{r.score}%</b></div>)}</div></div>
    <p><b>Matched:</b> {data.matched.map((s:string)=><span className="pill ok" key={s}>{s}</span>)}</p>
    <p><b>Gaps to close:</b> {data.gaps.length?data.gaps.map((s:string)=><span className="pill gap" key={s}>{s}</span>):"No gaps — you match this JD."}</p>
    <h3>Your {data.plan.company} round plan</h3>
    {data.plan.rounds.map((r:any,i:number)=><p key={r.round}><b>{i+1}. {r.round}</b> · {r.minutes} min<br/><span className="muted">{r.prep}</span></p>)}
    <h3>7 / 30 / 90-day gap-closing plan</h3>
    {data.learning.map((l:any)=><div key={l.when}><b>{l.when}</b><ul>{l.items.map((i:string)=><li key={i}>{i}</li>)}</ul></div>)}
    </>}
   </div>
   <div className="card wide" id="deep"><p className="eyebrow">Role Deep-Dive Bank · {loopRole.name}</p><h2>{loopRole.name} — Deep Questions &amp; Role Coding</h2>
    <p className="muted">FAANG loops do not stop at DSA + system design: they go deep on the role itself — Next.js/TypeScript/React for frontend, Node/PostgreSQL/Kafka for backend, RAG/LangGraph/MCP for AI, statistics/SQL for data science, and so on for all 18 roles. These {deep.topics.reduce((n,t)=>n+t.questions.length,0)} questions are also injected into the {loopRole.name} technical round above (and the autonomous interview). Pick a question, answer with proof + metric, get scored. Then solve the role coding challenges — real test suites, like the DSA round but on your stack.</p>
    {deep.topics.map(t=><div key={t.topic}><h3>{t.topic}</h3><ol>{t.questions.map(q=><li key={q}><button className="ghost" onClick={()=>{setDeepQ(q);setDeepAns("");setDeepFb(null);}}>Practice</button> {q}</li>)}</ol></div>)}
    {deepQ&&<><h3>Practice: {deepQ}</h3>
    <label>Your answer (result first, trade-off, metric)</label>
    <textarea value={deepAns} onChange={e=>setDeepAns(e.target.value)} placeholder="Production example → hard problem → trade-off → measurable result..."/>
    <button onClick={scoreDeep}>Score deep answer</button>
    {deepFb&&<><div className="score">{deepFb.score}/100</div><p><b>{deepFb.verdict}</b></p><ul>{deepFb.tips.map((t:string)=><li key={t}>{t}</li>)}</ul></>}</>}
    <h3>Role coding challenges — {loopRole.name}</h3>
    {deepProb&&<><label>Challenge</label><select value={deepProb.id} onChange={e=>{const c=deep.coding.find(x=>x.id===e.target.value)!;setDeepProbId(c.id);setDeepCode(c.starter);setDeepOut("");}}>{deep.coding.map(c=><option key={c.id} value={c.id}>{c.title} · {c.level}</option>)}</select>
    <p className="muted">{deepProb.prompt} Function name: <code>{deepProb.fn}</code></p>
    <p><span className="pill ok">{deepProb.pattern}</span><span className="pill gap">Target: {deepProb.target}</span></p>
    <p className="muted">Interviewer follow-up: {deepProb.followUp}</p>
    <textarea style={{minHeight:160,fontFamily:"monospace"}} value={deepCode||deepProb.starter} onChange={e=>setDeepCode(e.target.value)}/>
    <button onClick={runDeepTests}>Run role tests</button>{deepOut&&<pre>{deepOut}</pre>}</>}
   </div>
   <div className="card wide" id="live"><p className="eyebrow">Step 02 · Voice Interview</p><h2>Mock Interview</h2>
    {!data?<p className="muted">Analyzing…</p>:<>
    <p className="muted">Question {qi+1} / {allQ.length} {qi>=data.questions.length?"· Behavioral":"· Technical"} · {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,"0")}</p>
    <h3>{allQ[qi]}</h3>
    <button className="ghost" onClick={speak}>Listen</button><button className="ghost" onClick={listen}>Speak answer</button><button className="ghost" onClick={toggleTimer}>Start / pause timer</button>
    <label>Your answer</label><textarea value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Result first → Problem → Approach → Trade-off → Metric..."/>
    <button onClick={evaluate}>Score my answer</button><button className="ghost" onClick={()=>{setQi(Math.min(qi+1,allQ.length-1));setAnswer("");setFeedback(null);setSeconds(0);}}>Next question</button>
    {feedback&&<><div className="score">{feedback.score}/100</div><p><b>{feedback.verdict}</b> · {feedback.words} words · {feedback.dimensions.metrics} metrics · {feedback.dimensions.fillers} filler words</p>
    {["clarity","depth","proof","structure","relevance","communication"].map(k=><div key={k} className="radar"><span style={{textTransform:"capitalize"}}>{k}</span><div className="bar"><i style={{width:feedback.dimensions[k]+"%"}}/></div><b>{feedback.dimensions[k]}</b></div>)}
    <ul>{feedback.tips.map((t:string)=><li key={t}>{t}</li>)}</ul>
    <p className="muted">{feedback.dimensions.followUp}</p>
    <b>Ideal answer outline:</b><ol>{feedback.dimensions.idealOutline.map((o:string)=><li key={o}>{o}</li>)}</ol></>}
    </>}
   </div>
   <div className="card"><p className="eyebrow">Step 03 · Assessment</p><h2>Coding Round</h2>
    <label>Problem</label><select value={prob.id} onChange={e=>{const p=PROBLEMS.find(x=>x.id===e.target.value)!;setProb(p);setCode(p.starter);setOut("");}}>{PROBLEMS.map(p=><option key={p.id} value={p.id}>{p.title} · {p.level}</option>)}</select>
    <p className="muted">{prob.prompt} Function name: <code>{prob.fn}</code></p><p><span className="pill ok">{(prob as any).pattern}</span><span className="pill gap">Target: {(prob as any).target}</span></p><p className="muted">Interviewer follow-up: {(prob as any).followUp}</p>
    <textarea style={{minHeight:180,fontFamily:"monospace"}} value={code} onChange={e=>setCode(e.target.value)}/>
    <button onClick={runTests}>Run tests</button>{out&&<pre>{out}</pre>}
   </div>
   <div className="card"><p className="eyebrow">Step 04 · Architecture</p><h2>System Design</h2>
    <label>Scenario</label><select value={scenario.name} onChange={e=>{setScenario(SCENARIOS.find(x=>x.name===e.target.value)!);setPicked([]);}}>{SCENARIOS.map(s=><option key={s.name}>{s.name}</option>)}</select>
    <p className="muted">{scenario.name} at {scenario.scale}. Pick components:</p>
    <div className="checks">{COMPONENTS.map(c=><label key={c}><input type="checkbox" checked={picked.includes(c)} onChange={e=>setPicked(e.target.checked?[...picked,c]:picked.filter(x=>x!==c))}/>{c}</label>)}</div>
    <div className="score">{designScore}%</div><div className="bar"><i style={{width:designScore+"%"}}/></div>
    <p className="muted">{designScore===100?"Core architecture complete — now answer the deep dives below.":"Missing: "+need.filter(n=>!picked.includes(n)).join(", ")}</p><b>FAANG deep-dive questions:</b><ol>{((scenario as any).deepDive||[]).map((q:string)=><li key={q} className="muted">{q}</li>)}</ol>
    <label>Daily active users</label><input type="number" value={dau} onChange={e=>setDau(Number(e.target.value))}/>
    <label>Actions / user / day</label><input type="number" value={acts} onChange={e=>setActs(Number(e.target.value))}/>
    <p><b>~{cap.avgRps.toLocaleString()} req/s avg · {cap.peakRps.toLocaleString()} peak · {cap.storagePerMonthGB.toLocaleString()} GB/month</b></p>
    <p className="muted">{cap.note}</p>
   </div>
   </div>
  </section>
  <section className="group" id="results">
   <div className="group-head"><p className="eyebrow">04 · Results & Coaching</p><h2>Read the verdict</h2><p className="muted">Readiness, hiring console, STAR coaching, negotiation and the knowledge base.</p></div>
   <div className="grid">
   <div className="card wide dashboard"><p className="eyebrow">Command Center · {mode==="candidate"?"Candidate":"Hiring Team"} · {level}</p><h2>Readiness Dashboard</h2>
    <div className="dash">
     <div><span>Overall readiness</span><b>{readiness}%</b><div className="bar"><i style={{width:readiness+"%"}}/></div></div>
     <div><span>Resume ↔ JD match</span><b>{data?data.match+"%":"—"}</b><p className="muted">{data?data.verdict:"Run screening"}</p></div>
     <div><span>{loopRole.name} loop</span><b>{loopPassed}/{LOOP.length}</b><p className="muted">rounds passed</p></div>
     <div><span>Mock average</span><b>{history.length?avg+"/100":"—"}</b><p className="muted">{history.length} scored answers</p></div>
     <div><span>Session focus losses</span><b>{focusLoss}</b><p className="muted">tab switches this session (integrity signal)</p></div>
    </div>
    <p><b>Next best action:</b> {nextAction}</p>
    <h3>Hiring console</h3>
    <p className="muted">Configuration locked: <b>{loopRole.name}</b> · {company} bar · {level} · {LOOP.length} rounds · rubric — Clarity 15%, Depth 25%, Proof 20%, Structure 15%, Relevance 15%, Communication 10%.</p>
    <button onClick={copyKitLink}>Copy candidate link</button><button className="ghost" onClick={downloadKit}>Download interview kit</button><button className="ghost" onClick={()=>window.print()}>Print scorecard</button>
    {copied&&<p className="muted" role="status">{copied}</p>}
   </div>
   <div className="card" id="coaching"><p className="eyebrow">Step 05 · Behavioral</p><h2>STAR Story Coach</h2>
    <label>Your story in one line</label><input value={story} onChange={e=>setStory(e.target.value)} placeholder="e.g. Cut load time 50% for 500+ users"/>
    <button onClick={async()=>setStar(await post({action:"star",story}))}>Build STAR answer</button>
    {star&&<><p>{star.situation}</p><p>{star.task}</p><p>{star.action}</p><p>{star.result}</p></>}
    <h2 style={{marginTop:26}}>Salary Negotiation</h2>
    <label>Expected package</label><input value={expected} onChange={e=>setExpected(e.target.value)} placeholder="e.g. ₹18–22 LPA"/>
    <button onClick={async()=>setScript((await post({action:"negotiate",role,expected})).script)}>Generate script</button>
    {script.map((s,i)=><p key={i} className="muted">{i+1}. {s}</p>)}
   </div>
   <div className="card" id="knowledge"><p className="eyebrow">Step 06 · Knowledge Base</p><h2>Knowledge Search (RAG)</h2>
    <input value={ragQ} onChange={e=>setRagQ(e.target.value)}/><button onClick={searchRag}>Search</button>
    {rag&&(rag.results.length?rag.results.map((r:any)=><div key={r.title}><h3>{r.title}</h3><p className="muted">{r.text}</p></div>):<p className="muted">No match in the interview knowledge base. Coverage includes Node.js, Kafka, RAG, LangGraph and system design.</p>)}
    <h2 style={{marginTop:26}}>Your Progress {history.length?`· avg ${avg}/100`:""}</h2>
    {history.length?history.map((h,i)=><p key={i}>{h.date} — {h.role} @ {h.company}: <b>{h.score}/100</b></p>):<p className="muted">Scored answers appear here. Progress is stored on this device.</p>}
   </div>
   <Enterprise role={loopRole.name} roleId={loopRole.id} company={company} level={level}/>
   </div>
  </section>
  <footer>AI Interview OS — structured interviews, rubric scoring, clear hire decisions. Created by <a href="https://github.com/AmnaKhan1323">Amna Khan</a> · <a href="https://www.linkedin.com/in/amna-khan-38843b204">LinkedIn</a> · <a href="https://amnakhan1323.github.io/Portfolio/">Portfolio</a> · <a href="https://codewithamna.vercel.app">Code with Amna</a></footer>
 </main>;
}
