export const SKILLS=["JavaScript","TypeScript","React","Next.js","Node.js","PostgreSQL","Redis","Python","FastAPI","GraphQL","Microservices","Kafka","Docker","Kubernetes","AWS","RAG","Vector Database","LangChain","LangGraph","MCP","System Design","REST APIs","WebSockets","CI/CD","Testing","Tailwind CSS","Prisma","Express","LLM","AI Agents"];
export function extractSkills(text:string){const t=" "+text.toLowerCase()+" ";return SKILLS.filter(s=>{const names=[s.toLowerCase()];if(s==="Next.js")names.push("nextjs");if(s==="Node.js")names.push("nodejs","node");if(s==="React")names.push("reactjs");return names.some(n=>new RegExp("(?<![a-z0-9])"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![a-z0-9])").test(t));});}
export function questionsFor(skills:string[],role:string,company:string){
 const base=[`Tell me about yourself for this ${role} role${company?` at ${company}`:""}.`,`Explain a production project you built end-to-end. What broke, and how did you fix it?`,`Design a scalable system for 10 million users. Walk through APIs, database, cache, queue and failure handling.`];
 const per=skills.slice(0,8).map(s=>`Deep dive: How have you used ${s} in production? Give one hard problem, your trade-off, and measurable result.`);
 return [...base,...per,"Write code: given an array, return two indices whose values add to target. Explain complexity.","What will you learn in the next 90 days, and how will you prove it?"];
}
export function scoreAnswer(answer:string,question:string){
 const words=answer.trim().split(/\s+/).filter(Boolean).length;
 const hasExample=/example|project|built|production|result|%|users|latency|error/i.test(answer);
 const hasStructure=/first|then|because|trade|however|finally|so /i.test(answer);
 const qWords=question.toLowerCase().split(/\W+/).filter(w=>w.length>4);
 const hits=qWords.filter(w=>answer.toLowerCase().includes(w)).length;
 const score=words===0?0:Math.min(98,Math.round(25+Math.min(30,words/4)+(hasExample?20:0)+(hasStructure?13:0)+Math.min(10,hits*2)));
 const tips=[words<60?"Add more depth: aim 120-180 words with one concrete example.":"Good length — keep it crisp.",hasExample?"Strong: you gave real proof / metrics.":"Add proof: project name, scale, metric, result.",hasStructure?"Clear structure detected.":"Use structure: Problem → Approach → Trade-off → Result."];
 return {score,words,tips,verdict:score>=80?"Interview-ready":score>=60?"Good, polish proof":"Needs depth"};
}
export const KB=[
 {title:"React performance",text:"Memoize expensive renders, virtualize long lists, code-split routes, measure with Profiler and Web Vitals before optimizing."},
 {title:"System design basics",text:"Clarify scale, define APIs, choose SQL vs NoSQL, add cache, queue for async work, plan rate limits, retries, observability and failure modes."},
 {title:"RAG pipeline",text:"Chunk documents, embed, store in vector database, retrieve top-k, rerank, ground LLM answer with citations, evaluate faithfulness."},
 {title:"Kafka",text:"Producers publish events to topics, partitions give parallelism, consumer groups scale processing, offsets track progress, idempotency prevents duplicates."},
 {title:"GraphQL",text:"Schema-first APIs, resolvers fetch fields, DataLoader prevents N+1, persisted queries and depth limits protect production."},
 {title:"LangGraph agents",text:"Model agent as state graph: nodes do work, edges route, checkpoints persist state, human-in-loop approves risky actions."},
];
const STOP=new Set(["how","does","do","what","is","the","a","an","work","works","explain","tell","me","about","in","of","to","and","for"]);
export function ragSearch(q:string){const terms=q.toLowerCase().split(/\W+/).filter(t=>t&&!STOP.has(t));return KB.map(d=>({title:d.title,text:d.text,score:terms.reduce((n,t)=>n+(d.title.toLowerCase().includes(t)?3:0)+(d.text.toLowerCase().includes(t)?1:0),0)})).filter(d=>d.score>0).sort((a,b)=>b.score-a.score).slice(0,3);}
