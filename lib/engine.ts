export const SKILLS=["JavaScript","TypeScript","React","Next.js","Node.js","PostgreSQL","Redis","Python","FastAPI","GraphQL","Microservices","Kafka","Docker","Kubernetes","AWS","RAG","Vector Database","LangChain","LangGraph","MCP","System Design","REST APIs","WebSockets","CI/CD","Testing","Tailwind CSS","Prisma","Express","LLM","AI Agents"];
export function extractSkills(text:string){const t=" "+text.toLowerCase()+" ";return SKILLS.filter(s=>{const names=[s.toLowerCase()];if(s==="Next.js")names.push("nextjs");if(s==="Node.js")names.push("nodejs","node");if(s==="React")names.push("reactjs");return names.some(n=>new RegExp("(?<![a-z0-9])"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![a-z0-9])").test(t));});}
export function questionsFor(skills:string[],role:string,company:string){
 const base=[`Tell me about yourself for this ${role} role${company?` at ${company}`:""}.`,`Explain a production project you built end-to-end. What broke, and how did you fix it?`,`Design a multi-region rate limiter or payment ledger at FAANG depth: capacity math, consistency, hot partitions, exactly-once, failure modes, cost.`];
 const per=skills.slice(0,8).map(s=>`Deep dive: How have you used ${s} in production? Give one hard problem, your trade-off, and measurable result.`);
 return [...base,...per,"Hard coding: median of two sorted arrays in O(log min(m,n)), or LRU cache O(1) then LFU. State pattern, complexity, edge cases, follow-up.","What will you learn in the next 90 days, and how will you prove it?"];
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
 {title:"JavaScript",text:"JavaScript is the programming language of the web. It runs in browsers and on servers, uses an event loop for async work, and powers interactive UIs and APIs."},
 {title:"TypeScript",text:"TypeScript adds static types to JavaScript, catching errors at compile time and making large codebases safer to refactor."},
 {title:"React performance",text:"Memoize expensive renders, virtualize long lists, code-split routes, measure with Profiler and Web Vitals before optimizing."},
 {title:"Next.js",text:"Next.js is a React framework with server rendering, routing, API routes and image optimization for fast full-stack web apps."},
 {title:"Node.js",text:"Node.js is a JavaScript runtime built on Chrome's V8 engine. It uses a non-blocking event loop, so one server can handle many concurrent connections. Developers use Node.js with Express or Fastify to build REST APIs, real-time WebSocket services and microservices."},
 {title:"PostgreSQL",text:"PostgreSQL is a relational database with ACID transactions, indexes, joins and JSONB. Use indexes for hot queries and connection pooling in production."},
 {title:"Redis",text:"Redis is an in-memory store used for caching, sessions, rate limiting and queues. Set TTLs and plan eviction so memory stays bounded."},
 {title:"Python and FastAPI",text:"Python is a general-purpose language popular for APIs and AI. FastAPI builds fast, typed Python APIs with automatic OpenAPI docs and async support."},
 {title:"System design basics",text:"Clarify scale, define APIs, choose SQL vs NoSQL, add cache, queue for async work, plan rate limits, retries, observability and failure modes."},
 {title:"Microservices",text:"Microservices split a system into small independent services with their own data, communicating via APIs or events. They scale independently but add operational complexity."},
 {title:"RAG pipeline",text:"Chunk documents, embed, store in vector database, retrieve top-k, rerank, ground LLM answer with citations, evaluate faithfulness."},
 {title:"Kafka",text:"Producers publish events to topics, partitions give parallelism, consumer groups scale processing, offsets track progress, idempotency prevents duplicates."},
 {title:"GraphQL",text:"Schema-first APIs, resolvers fetch fields, DataLoader prevents N+1, persisted queries and depth limits protect production."},
 {title:"Docker and Kubernetes",text:"Docker packages apps into containers. Kubernetes schedules and scales those containers, restarts failures and manages rollouts."},
 {title:"AWS",text:"AWS is Amazon's cloud: EC2 compute, S3 storage, RDS databases, Lambda serverless functions and IAM access control."},
 {title:"LangChain",text:"LangChain connects LLMs to tools, retrievers and chains so apps can answer from documents and call APIs."},
 {title:"LangGraph agents",text:"Model agent as state graph: nodes do work, edges route, checkpoints persist state, human-in-loop approves risky actions."},
 {title:"MCP",text:"Model Context Protocol (MCP) standardizes how AI models connect to external tools and data sources through servers."},
 {title:"Behavioral STAR answers",text:"Use STAR: Situation, Task, Action, Result. Lead with the result metric, keep it under two minutes, and prepare stories for conflict, failure, ownership and ambiguity."},
 {title:"Salary negotiation",text:"Anchor on the role band and your expected range, stay silent after your number, trade base against joining bonus or equity, and get the final offer in writing."},
 {title:"Advanced DSA patterns",text:"FAANG hard patterns: two heaps for median stream, monotonic stack and deque for next-greater and sliding window maximum, bidirectional BFS for word ladder, topological sort for alien dictionary and course schedule, binary search on partition for median of two sorted arrays, DP for regex matching and edit distance, hashmap plus doubly linked list for LRU and LFU cache, DFS memoization on DAG for longest increasing path in matrix."},
 {title:"Advanced system design",text:"FAANG system design deep dives: multi-region rate limiter accuracy versus latency, payment ledger exactly-once with idempotency keys and outbox, Google Drive chunking dedupe and delta sync, news feed fanout hybrid for celebrity hot partitions, ticket booking zero oversell with seat hold TTL, metrics pipeline cardinality and late events, consistent hashing, sharding, replication, failover and cost."},
 {title:"Next.js caching deep dive",text:"Next.js App Router: Server Components render on server, Client Components hydrate in browser, only serializable props cross the boundary. Caching layers: request memoization, Data Cache, Full Route Cache, Router Cache; revalidate by tag or path. Streaming with Suspense improves TTFB and LCP; watch CLS."},
 {title:"TypeScript deep dive",text:"TypeScript deep: discriminated unions with exhaustive never checks, generics with keyof and infer, unknown at system boundaries validated with zod, conditional and mapped types, strict null checks. Types lie at JSON boundaries: dates, Decimal, null."},
 {title:"React deep dive",text:"React deep: concurrent rendering with useTransition and Suspense, reconciliation keys, memo boundaries, state colocation, virtualization for long lists, Profiler evidence before optimizing, Core Web Vitals LCP INP CLS."},
 {title:"AI ML data science interview depth",text:"AI engineer depth: RAG chunking hybrid search rerank citations evals, LangGraph state checkpoint human-in-loop, MCP tool security, prompt injection. ML depth: calibration, imbalance, drift, feature store point-in-time correctness. Data science depth: A/B power multiple testing, causal inference, SQL window functions, leakage."},
 {title:"Role-specific interview rounds",text:"Every tech role loop: HR screen, online assessment, DSA coding, role technical deep-dive (Next.js TypeScript React Node Python SQL statistics as per role), LLD or role design, system design, debugging, behavioral, managerial, bar raiser, director, HR final. Role coding challenges with real tests for frontend backend full-stack AI ML data science DevOps QA mobile security cloud product UX blockchain embedded game."},
 {title:"Exactly-once payment ledger",text:"Payment ledger design: double-entry accounting, idempotency keys on every write, transactional outbox for events, reconciliation jobs, immutable audit log, sharding by account, exactly-once processing with dedupe table and compensating transactions for failures."},
 {title:"Capacity estimation",text:"Estimate requests per second from daily users times actions divided by 86400, plan peak at 3x average, and size storage from payload times writes times retention days."},
];
const STOP=new Set(["how","does","do","what","is","the","a","an","work","works","explain","tell","me","about","in","of","to","and","for"]);
function tokens(s:string){return s.toLowerCase().replace(/node\.js/g,"nodejs").replace(/next\.js/g,"nextjs").replace(/react\.js/g,"reactjs").split(/[^a-z0-9+#]+/).filter(Boolean);}
export function ragSearch(q:string){
 const terms=[...new Set(tokens(q).filter(t=>!STOP.has(t)))];
 if(terms.includes("nodejs")&&!terms.includes("node"))terms.push("node");
 if(terms.includes("node")&&!terms.includes("nodejs"))terms.push("nodejs");
 return KB.map(d=>{
  const titleTokens=new Set(tokens(d.title));const textTokens=new Set(tokens(d.text));
  const score=terms.reduce((n,t)=>n+(titleTokens.has(t)?5:0)+(textTokens.has(t)?1:0),0);
  return {title:d.title,text:d.text,score};
 }).filter(d=>d.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
}
