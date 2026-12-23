"use client";
import {useEffect,useRef,useState} from "react";
import {COMPANIES,PROBLEMS,SCENARIOS,capacity} from "@/lib/advanced";
import {ROUNDS} from "@/lib/rounds";
import {ROLES} from "@/lib/roles";
const SAMPLE_RESUME="Amna Khan, Full-Stack Software Engineer, 3 years. React Next.js TypeScript Node.js Python FastAPI PostgreSQL Redis Kafka Docker Kubernetes AWS GraphQL Microservices RAG Vector Database LangChain LangGraph MCP System Design. Built production products used by 500+ users across 35+ countries, cut bundle 40%, load time 50%.";
const SAMPLE_JD="Full-Stack Engineer: React, Next.js, TypeScript, Node.js, PostgreSQL, Redis, GraphQL, Microservices, Kafka, Docker, Kubernetes, AWS, RAG, LangChain, LangGraph, MCP, System Design, Testing, CI/CD.";
const COMPONENTS=["Load Balancer","API Gateway","Auth","PostgreSQL","Redis Cache","Kafka Queue","Object Storage","CDN","Rate Limiter","Observability"];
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
 const [loopRole,setLoopRole]=useState(ROLES[2]);const LOOP=loopRole.rounds;const [roundIdx,setRoundIdx]=useState(0);const [roundQ,setRoundQ]=useState(0);const [roundAns,setRoundAns]=useState("");const [roundFb,setRoundFb]=useState<any>(null);const [passed,setPassed]=useState<Record<string,number>>({});
 useEffect(()=>{try{setPassed(JSON.parse(localStorage.getItem("aios-role-rounds")||"{}"))}catch{}},[]);
 async function scoreRound(){const r=LOOP[roundIdx];const d=await post({action:"score",answer:roundAns,question:r.questions[roundQ]});setRoundFb(d);
  if(d.score>=r.pass){const k=loopRole.id+":"+r.id;const np={...passed,[k]:Math.max(passed[k]||0,d.score)};setPassed(np);localStorage.setItem("aios-role-rounds",JSON.stringify(np));}}
 useEffect(()=>{try{setHistory(JSON.parse(localStorage.getItem("aios-history")||"[]"))}catch{}},[]);
 useEffect(()=>{analyze();},[]); // eslint-disable-line
 async function post(body:any){const r=await fetch("/api/interview",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});return r.json();}
 async function analyze(){try{const d=await post({resume,jd,role,company});setData(d);setQi(0);setFeedback(null);}catch{alert("Something went wrong. Please try again.");}}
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
 async function searchRag(){try{const r=await fetch("/api/rag?q="+encodeURIComponent(ragQ));setRag(await r.json());}catch{setRag({results:[]});}}
 function toggleTimer(){if(timer.current){clearInterval(timer.current);timer.current=null;}else{timer.current=setInterval(()=>setSeconds(s=>s+1),1000);}}
 function downloadReport(){if(!data)return;const md=`# AI Interview OS Report\nRole: ${role} @ ${company}\nMatch: ${data.match}% — ${data.verdict}\nMatched: ${data.matched.join(", ")}\nGaps: ${data.gaps.join(", ")||"none"}\n\n## Rounds\n${data.plan.rounds.map((r:any)=>`- ${r.round} (${r.minutes} min): ${r.prep}`).join("\n")}\n\n## 7/30/90 Plan\n${data.learning.map((l:any)=>`### ${l.when}\n${l.items.map((i:string)=>"- "+i).join("\n")}`).join("\n")}\n\nGenerated free by AI Interview OS — by Amna Khan`;
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([md],{type:"text/markdown"}));a.download="interview-report.md";a.click();}
 const need=scenario.need;const designScore=Math.round(need.filter(n=>picked.includes(n)).length/need.length*100);
 const cap=capacity(dau,acts,2);
 const avg=history.length?Math.round(history.reduce((n,h)=>n+h.score,0)/history.length):0;
 return <main>
  <nav className="nav"><b>AI Interview OS</b><span>Analyzer · Every Tech Role Loop · Coding · Design · RAG</span><a href="https://github.com/AmnaKhan1323/ai-interview-os">GitHub</a></nav>
  <section className="hero"><span className="badge">AI Interview Platform · Built by Amna Khan</span>
  <h1>Structured interviews, <span>at FAANG standard.</span></h1>
  <p className="sub">Resume + JD in. Out comes a company-specific round plan, skill radar, scored mock interview with voice, a real coding test-suite, system-design scoring with capacity math, STAR story coach, salary-negotiation script and a downloadable report.</p>
  <div className="stats"><div><b>6</b><span>company playbooks</span></div><div><b>{PROBLEMS.length}</b><span>coding problems + tests</span></div><div><b>{SCENARIOS.length}</b><span>design scenarios</span></div><div><b>{ROLES.length}</b><span>tech roles, full loops</span></div><div><b>30</b><span>2027 skills tracked</span></div></div>
  <button onClick={analyze}>Analyze my match</button><button className="ghost" onClick={downloadReport}>Download report</button>
  <p className="muted">Next.js • TypeScript • React • Node APIs • GraphQL • RAG • Python/FastAPI agent • LangGraph • MCP • Kafka • Docker • Kubernetes • AWS-ready infra</p></section>

  <section className="grid">
   <div className="card wide"><p className="eyebrow">Step 01 · Screening</p><h2>Resume + JD Analyzer</h2>
    <div className="row"><div><label>Role</label><input value={role} onChange={e=>setRole(e.target.value)}/></div>
    <div><label>Target company</label><select value={company} onChange={e=>setCompany(e.target.value)}>{COMPANIES.map(c=><option key={c.name}>{c.name}</option>)}</select></div></div>
    <div className="row"><div><label>Your resume text</label><textarea value={resume} onChange={e=>setResume(e.target.value)}/></div>
    <div><label>Job description</label><textarea value={jd} onChange={e=>setJd(e.target.value)}/></div></div>
    <button onClick={analyze}>Analyze match</button>
    {data&&<><div className="row"><div><div className="score">{data.match}%</div><div className="bar"><i style={{width:data.match+"%"}}/></div>
    <p><b>{data.verdict}</b></p><p className="muted">{data.plan.company} bar ≈ {data.plan.bar}% · {data.plan.focus}<br/>{data.plan.readiness}</p></div>
    <div>{data.radar.map((r:any)=><div key={r.name} className="radar"><span>{r.name}</span><div className="bar"><i style={{width:r.score+"%"}}/></div><b>{r.score}%</b></div>)}</div></div>
    <p><b>Matched:</b> {data.matched.map((s:string)=><span className="pill ok" key={s}>{s}</span>)}</p>
    <p><b>Learn next:</b> {data.gaps.length?data.gaps.map((s:string)=><span className="pill gap" key={s}>{s}</span>):"No gaps — you match this JD."}</p>
    <h3>Your {data.plan.company} round plan</h3>
    {data.plan.rounds.map((r:any,i:number)=><p key={r.round}><b>{i+1}. {r.round}</b> · {r.minutes} min<br/><span className="muted">{r.prep}</span></p>)}
    <h3>7 / 30 / 90-day gap-closing plan</h3>
    {data.learning.map((l:any)=><div key={l.when}><b>{l.when}</b><ul>{l.items.map((i:string)=><li key={i}>{i}</li>)}</ul></div>)}
    </>}
   </div>


   <div className="card wide"><p className="eyebrow">Interview Loop · All Rounds</p><h2>Full Interview Loop — {loopRole.name}</h2>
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
    <p><b>{roundFb.score>=r.pass?"Round passed — next round unlocked.":"Below bar ("+r.pass+") — use tips below and retry."}</b> · {roundFb.verdict}</p>
    <ul>{roundFb.tips.map((t:string)=><li key={t}>{t}</li>)}</ul></>}
    <p><b>{loopRole.name} loop progress: {LOOP.filter(r=>passed[loopRole.id+":"+r.id]!==undefined).length}/{LOOP.length} rounds passed</b>{LOOP.every(r=>passed[loopRole.id+":"+r.id]!==undefined)?" — Full loop cleared.":""}</p></>;})()}
   </div>

   <div className="card wide"><p className="eyebrow">Step 02 · Voice Interview</p><h2>Mock Interview</h2>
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
    <p className="muted">{prob.prompt} Function name: <code>{prob.fn}</code></p>
    <textarea style={{minHeight:180,fontFamily:"monospace"}} value={code} onChange={e=>setCode(e.target.value)}/>
    <button onClick={runTests}>Run tests</button>{out&&<pre>{out}</pre>}
   </div>

   <div className="card"><p className="eyebrow">Step 04 · Architecture</p><h2>System Design</h2>
    <label>Scenario</label><select value={scenario.name} onChange={e=>{setScenario(SCENARIOS.find(x=>x.name===e.target.value)!);setPicked([]);}}>{SCENARIOS.map(s=><option key={s.name}>{s.name}</option>)}</select>
    <p className="muted">{scenario.name} at {scenario.scale}. Pick components:</p>
    <div className="checks">{COMPONENTS.map(c=><label key={c}><input type="checkbox" checked={picked.includes(c)} onChange={e=>setPicked(e.target.checked?[...picked,c]:picked.filter(x=>x!==c))}/>{c}</label>)}</div>
    <div className="score">{designScore}%</div><div className="bar"><i style={{width:designScore+"%"}}/></div>
    <p className="muted">{designScore===100?"Complete architecture. Now: failure modes, hot partitions, cost.":"Missing: "+need.filter(n=>!picked.includes(n)).join(", ")}</p>
    <label>Daily active users</label><input type="number" value={dau} onChange={e=>setDau(Number(e.target.value))}/>
    <label>Actions / user / day</label><input type="number" value={acts} onChange={e=>setActs(Number(e.target.value))}/>
    <p><b>~{cap.avgRps.toLocaleString()} req/s avg · {cap.peakRps.toLocaleString()} peak · {cap.storagePerMonthGB.toLocaleString()} GB/month</b></p>
    <p className="muted">{cap.note}</p>
   </div>

   <div className="card"><p className="eyebrow">Step 05 · Behavioral</p><h2>STAR Story Coach</h2>
    <label>Your story in one line</label><input value={story} onChange={e=>setStory(e.target.value)} placeholder="e.g. Cut load time 50% for 500+ users"/>
    <button onClick={async()=>setStar(await post({action:"star",story}))}>Build STAR answer</button>
    {star&&<><p>{star.situation}</p><p>{star.task}</p><p>{star.action}</p><p>{star.result}</p></>}
    <h2 style={{marginTop:26}}>Salary Negotiation</h2>
    <label>Expected package</label><input value={expected} onChange={e=>setExpected(e.target.value)} placeholder="e.g. ₹18–22 LPA"/>
    <button onClick={async()=>setScript((await post({action:"negotiate",role,expected})).script)}>Generate script</button>
    {script.map((s,i)=><p key={i} className="muted">{i+1}. {s}</p>)}
   </div>

   <div className="card"><p className="eyebrow">Step 06 · Knowledge Base</p><h2>Knowledge Search (RAG)</h2>
    <input value={ragQ} onChange={e=>setRagQ(e.target.value)}/><button onClick={searchRag}>Search</button>
    {rag&&(rag.results.length?rag.results.map((r:any)=><div key={r.title}><h3>{r.title}</h3><p className="muted">{r.text}</p></div>):<p className="muted">No match — this base covers tech/interview topics. Try Node.js, Kafka, RAG, LangGraph, system design.</p>)}
    <h2 style={{marginTop:26}}>Your Progress {history.length?`· avg ${avg}/100`:""}</h2>
    {history.length?history.map((h,i)=><p key={i}>{h.date} — {h.role} @ {h.company}: <b>{h.score}/100</b></p>):<p className="muted">No scored answers yet. History saves on this device, free.</p>}
   </div>
  </section>
  <footer>Built by <a href="https://github.com/AmnaKhan1323">Amna Khan</a> · <a href="https://www.linkedin.com/in/amna-khan-38843b204">LinkedIn</a> · <a href="https://amnakhan1323.github.io/Portfolio/">Portfolio</a> · <a href="https://codewithamna.vercel.app">Code with Amna</a></footer>
 </main>;
}
