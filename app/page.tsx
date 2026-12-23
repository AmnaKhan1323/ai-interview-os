"use client";
import {useEffect,useState} from "react";
const SAMPLE_RESUME="Amna Khan, Full-Stack Software Engineer, 3 years. React Next.js TypeScript Node.js Python FastAPI PostgreSQL Redis Kafka Docker Kubernetes AWS GraphQL Microservices RAG Vector Database LangChain LangGraph MCP System Design. Built production products used by 500+ users across 35+ countries, cut bundle 40%, load time 50%.";
const SAMPLE_JD="Full-Stack Engineer: React, Next.js, TypeScript, Node.js, PostgreSQL, Redis, GraphQL, Microservices, Kafka, Docker, Kubernetes, AWS, RAG, LangChain, LangGraph, MCP, System Design, Testing, CI/CD.";
const COMPONENTS=["Load Balancer","API Gateway","Auth","PostgreSQL","Redis Cache","Kafka Queue","Object Storage","CDN","Rate Limiter","Observability"];
export default function Home(){
 const [resume,setResume]=useState(SAMPLE_RESUME);const [jd,setJd]=useState(SAMPLE_JD);const [role,setRole]=useState("Full-Stack Engineer");const [company,setCompany]=useState("Dream Company");
 const [data,setData]=useState<any>(null);const [qi,setQi]=useState(0);const [answer,setAnswer]=useState("");const [feedback,setFeedback]=useState<any>(null);
 const [code,setCode]=useState("function twoSum(nums,target){const m=new Map();for(let i=0;i<nums.length;i++){const need=target-nums[i];if(m.has(need))return[m.get(need),i];m.set(nums[i],i);}return[];}\nconsole.log(twoSum([2,7,11,15],9));");
 const [out,setOut]=useState("");const [picked,setPicked]=useState<string[]>([]);const [ragQ,setRagQ]=useState("How does RAG work?");const [rag,setRag]=useState<any>(null);const [history,setHistory]=useState<any[]>([]);
 useEffect(()=>{try{setHistory(JSON.parse(localStorage.getItem("aios-history")||"[]"))}catch{}},[]);
 async function analyze(){try{const r=await fetch("/api/interview",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({resume,jd,role,company})});const d=await r.json();setData(d);setQi(0);setFeedback(null);}catch{alert("Something went wrong. Please try again.");}}
 async function evaluate(){const q=data?.questions?.[qi]||"Tell me about yourself";const r=await fetch("/api/interview",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"score",answer,question:q})});const d=await r.json();setFeedback(d);const h=[{date:new Date().toLocaleString(),score:d.score,role,company},...history].slice(0,8);setHistory(h);localStorage.setItem("aios-history",JSON.stringify(h));}
 function runCode(){const logs:string[]=[];const fake={log:(...a:any[])=>logs.push(a.map(x=>JSON.stringify(x)).join(" "))};try{new Function("console",code)(fake);setOut(logs.join("\n")||"Ran with no output. Expected [0,1] for sample.");}catch(e:any){setOut("Error: "+e.message);}}
 function speak(){const q=data?.questions?.[qi];if(q&&"speechSynthesis" in window)speechSynthesis.speak(new SpeechSynthesisUtterance(q));}
 function listen(){const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;if(!SR){alert("Voice input not supported in this browser. Type your answer.");return;}const r=new SR();r.lang="en-IN";r.onresult=(e:any)=>setAnswer(e.results[0][0].transcript);r.start();}
 async function searchRag(){try{const r=await fetch("/api/rag?q="+encodeURIComponent(ragQ));setRag(await r.json());}catch{setRag({results:[]});}}
 async function gql(){const r=await fetch("/api/graphql",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query:"{ skills }"})});alert(JSON.stringify(await r.json()).slice(0,500));}
 const designScore=Math.round(picked.length/COMPONENTS.length*100);
 return <main>
  <section className="hero"><span className="badge">FREE • NO SIGN-UP • BUILT BY AMNA KHAN</span>
  <h1>AI Interview <span>Operating System</span></h1>
  <p className="sub">Paste your resume + job description. Get skill-match, gap plan, mock interview questions, instant answer scoring, coding practice, system-design builder, voice mode and RAG knowledge search — in one place.</p>
  <button onClick={analyze}>Start My Interview →</button><button className="ghost" onClick={gql}>Try GraphQL API</button>
  <p className="muted">Stack inside: Next.js • TypeScript • React • Node APIs • GraphQL • RAG • Python/FastAPI agent service • LangGraph • MCP • Kafka • Docker • Kubernetes • AWS-ready infra.</p></section>

  <section className="grid">
   <div className="card"><h2>1) Resume + JD Analyzer</h2>
    <label>Role</label><input value={role} onChange={e=>setRole(e.target.value)}/>
    <label>Company</label><input value={company} onChange={e=>setCompany(e.target.value)}/>
    <label>Your resume text</label><textarea value={resume} onChange={e=>setResume(e.target.value)}/>
    <label>Job description</label><textarea value={jd} onChange={e=>setJd(e.target.value)}/>
    <button onClick={analyze}>Analyze Match</button>
    {data&&<><div className="score">{data.match}%</div><div className="bar"><i style={{width:data.match+"%"}}/></div>
    <p><b>Matched:</b> {data.matched.map((s:string)=><span className="pill" key={s}>{s}</span>)}</p>
    <p><b>Learn next:</b> {data.gaps.length?data.gaps.map((s:string)=><span className="pill" key={s}>{s}</span>):"No gaps — you match this JD."}</p></>}
   </div>

   <div className="card"><h2>2) Mock Interview</h2>
    {!data?<p className="muted">Click Analyze Match first — questions will be generated from your JD skills.</p>:<>
    <p className="muted">Question {qi+1} / {data.questions.length}</p><h3>{data.questions[qi]}</h3>
    <button className="ghost" onClick={speak}>🔊 Listen</button><button className="ghost" onClick={listen}>🎤 Speak Answer</button>
    <label>Your answer</label><textarea value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Problem → Approach → Trade-off → Result, with metrics..."/>
    <button onClick={evaluate}>Score My Answer</button><button className="ghost" onClick={()=>{setQi(Math.min(qi+1,data.questions.length-1));setAnswer("");setFeedback(null);}}>Next Question</button>
    {feedback&&<><div className="score">{feedback.score}/100</div><p><b>{feedback.verdict}</b> • {feedback.words} words</p><ul>{feedback.tips.map((t:string)=><li key={t}>{t}</li>)}</ul></>}
    </>}
   </div>

   <div className="card"><h2>3) Coding Round (live runner)</h2><p className="muted">Two Sum — edit and run JavaScript instantly in your browser.</p>
    <textarea style={{minHeight:190,fontFamily:"monospace"}} value={code} onChange={e=>setCode(e.target.value)}/>
    <button onClick={runCode}>Run Code ▶</button>{out&&<pre>{out}</pre>}
   </div>

   <div className="card"><h2>4) System Design Builder</h2><p className="muted">Design for 10M users. Pick components:</p>
    <div className="checks">{COMPONENTS.map(c=><label key={c}><input type="checkbox" checked={picked.includes(c)} onChange={e=>setPicked(e.target.checked?[...picked,c]:picked.filter(x=>x!==c))}/>{c}</label>)}</div>
    <div className="score">{designScore}%</div><div className="bar"><i style={{width:designScore+"%"}}/></div>
    <p className="muted">{designScore>=80?"Strong architecture. Now explain failure modes + scaling bottlenecks.":designScore>=50?"Good start. Add cache, queue, rate limit and observability.":"Add load balancer, database, cache and queue first."}</p>
   </div>

   <div className="card"><h2>5) RAG Knowledge Search</h2><input value={ragQ} onChange={e=>setRagQ(e.target.value)}/><button onClick={searchRag}>Search Knowledge</button>
    {rag&&(rag.results.length?rag.results.map((r:any)=><div key={r.title}><h3>{r.title}</h3><p className="muted">{r.text}</p></div>):<p className="muted">No match found. Try: RAG, Kafka, GraphQL, LangGraph, system design.</p>)}
   </div>

   <div className="card"><h2>6) Your Progress</h2>{history.length?history.map((h,i)=><p key={i}>{h.date} — {h.role} @ {h.company}: <b>{h.score}/100</b></p>):<p className="muted">No scored answers yet. Your history saves on this device, free.</p>}
    <p className="muted">Built by <a href="https://github.com/AmnaKhan1323">Amna Khan</a> • <a href="https://www.linkedin.com/in/amna-khan-38843b204">LinkedIn</a> • <a href="https://amnakhan1323.github.io/Portfolio/">Portfolio</a></p>
   </div>
  </section>
 </main>;
}
