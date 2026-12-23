export const COMPANIES=[
 {name:"Google",bar:88,focus:"Algorithms, system design, Googleyness",rounds:["Recruiter Screen","Coding ×2","System Design","Behavioral (Googleyness)","Team Match"]},
 {name:"Amazon",bar:85,focus:"Leadership Principles, coding, scalable design",rounds:["Recruiter Screen","Online Assessment","Coding","System Design","Bar Raiser (LP deep-dive)"]},
 {name:"Microsoft",bar:84,focus:"Coding, design, growth mindset",rounds:["Recruiter Screen","Coding","System Design","Behavioral","As-Appropriate (AA) Round"]},
 {name:"Meta",bar:90,focus:"Speed coding, product sense, design at scale",rounds:["Recruiter Screen","Coding ×2","System / Product Design","Behavioral","Hiring Committee"]},
 {name:"Netflix",bar:89,focus:"Senior judgment, culture memo, deep expertise",rounds:["Recruiter Screen","Technical Deep-Dive","System Design","Culture Fit","Director Round"]},
 {name:"Startup / Product Co",bar:75,focus:"Shipping speed, ownership, full-stack breadth",rounds:["Founder / Hiring Manager","Take-home or Live Build","System Design (practical)","Culture Fit"]},
];
export const CATEGORIES:Record<string,string[]>={Frontend:["JavaScript","TypeScript","React","Next.js","Tailwind CSS"],Backend:["Node.js","Express","Python","FastAPI","GraphQL","REST APIs","WebSockets"],Data:["PostgreSQL","Redis","Kafka","Prisma","Vector Database"],AI:["RAG","LangChain","LangGraph","MCP","LLM","AI Agents"],Platform:["Docker","Kubernetes","AWS","CI/CD","Microservices","System Design","Testing"]};
export function radar(resumeSkills:string[],jdSkills:string[]){
 return Object.entries(CATEGORIES).map(([name,skills])=>{
  const needed=skills.filter(s=>jdSkills.includes(s));
  const have=needed.filter(s=>resumeSkills.includes(s));
  const score=needed.length?Math.round(have.length/needed.length*100):Math.round(skills.filter(s=>resumeSkills.includes(s)).length/skills.length*100);
  return {name,score,have:have.length,needed:needed.length||skills.length};
 });
}
export function learningPlan(gaps:string[]){
 const g=gaps.length?gaps:["System Design depth","Behavioral stories"];
 return [
  {when:"Next 7 days",items:g.slice(0,3).map(s=>`Build one small project feature using ${s} and write what broke + fix.`)},
  {when:"Next 30 days",items:g.slice(0,5).map(s=>`Production-depth ${s}: official docs, 2 interview questions/day, one public demo or blog note.`)},
  {when:"Next 90 days",items:["Mock interview weekly with scored answers (target 85+/100).","One system-design case per week with capacity math + failure modes.","Ship one visible proof: live project, talk, or detailed write-up."]},
 ];
}
export function interviewPlan(company:string,match:number,gaps:string[]){
 const c=COMPANIES.find(x=>x.name===company)||COMPANIES[5];
 return {company:c.name,bar:c.bar,focus:c.focus,readiness:match>=c.bar?"At/above bar — polish stories + speed":match>=c.bar-15?"Close — close top gaps, then mock weekly":"Build phase — follow the 7/30/90 plan first",
  rounds:c.rounds.map((r,i)=>({round:r,minutes:[30,45,45,45,30,30][i]||45,prep:i===0?"2-minute intro + why this company + salary range ready":/Coding|Assessment|Build/.test(r)?"Patterns: hashmap, two pointers, sliding window, BFS/DFS, heap. Narrate complexity.":/Design/.test(r)?"Capacity math → APIs → data model → cache/queue → failure modes.":/Behavioral|Culture|Bar|Googleyness|Director|AA/.test(r)?"6 STAR stories with metrics: conflict, failure, ownership, ambiguity, impact, mentoring.":"Questions for them: team roadmap, success in 6 months, on-call, growth path."})),
  topGaps:gaps.slice(0,5)};
}
export function scoreDimensions(answer:string,question:string,base:number){
 const words=answer.trim().split(/\s+/).filter(Boolean).length;
 const fillers=(answer.match(/\b(um+|uh+|like|basically|actually|you know)\b/gi)||[]).length;
 const metrics=(answer.match(/\d+(\.\d+)?\s*(%|x|ms|s|users|countries|hours|days)?/gi)||[]).length;
 const clamp=(n:number)=>Math.max(0,Math.min(100,Math.round(n)));
 return {clarity:clamp(base+(words>60?5:-15)-fillers*3),depth:clamp(base+(words>120?8:words>60?0:-20)),proof:clamp(metrics>=2?92:metrics===1?70:35),structure:clamp(/first|then|because|trade|result|finally/i.test(answer)?88:45),relevance:clamp(base+5),communication:clamp(90-fillers*6-(words>260?15:0)),fillers,metrics,
  followUp:"Follow-up an interviewer would ask: What was the hardest trade-off, what metric moved, and what would you do differently at 10x scale?",
  idealOutline:["Hook: one-line result first.","Problem + constraints (scale, deadline, users).","Your approach + one trade-off you rejected.","Proof: metric before → after.","Lesson + how it applies to this role."]};
}
export const PROBLEMS=[
 {id:"two-sum",title:"Two Sum",level:"Easy",fn:"twoSum",prompt:"Return indices of two numbers adding to target.",starter:"function twoSum(nums,target){\n  // your code\n}",tests:[{args:[[2,7,11,15],9],expected:[0,1]},{args:[[3,2,4],6],expected:[1,2]},{args:[[3,3],6],expected:[0,1]}]},
 {id:"valid-parens",title:"Valid Parentheses",level:"Easy",fn:"isValid",prompt:"Return true if brackets ()[]{} are balanced.",starter:"function isValid(s){\n  // your code\n}",tests:[{args:["()[]{}"],expected:true},{args:["(]"],expected:false},{args:["{[]}"],expected:true}]},
 {id:"merge-intervals",title:"Merge Intervals",level:"Medium",fn:"merge",prompt:"Merge overlapping intervals.",starter:"function merge(intervals){\n  // your code\n}",tests:[{args:[[[1,3],[2,6],[8,10]]],expected:[[1,6],[8,10]]},{args:[[[1,4],[4,5]]],expected:[[1,5]]}]},
 {id:"max-subarray",title:"Maximum Subarray (Kadane)",level:"Medium",fn:"maxSubArray",prompt:"Largest sum of a contiguous subarray.",starter:"function maxSubArray(nums){\n  // your code\n}",tests:[{args:[[-2,1,-3,4,-1,2,1,-5,4]],expected:6},{args:[[5,4,-1,7,8]],expected:23}]},
 {id:"group-anagrams",title:"Group Anagrams",level:"Medium",fn:"groupAnagrams",prompt:"Group words that are anagrams.",starter:"function groupAnagrams(strs){\n  // your code\n}",tests:[{args:[["eat","tea","tan","ate","nat","bat"]],expected:[["eat","tea","ate"],["tan","nat"],["bat"]]}]},
 {id:"top-k",title:"Top K Frequent",level:"Medium",fn:"topKFrequent",prompt:"Return k most frequent numbers.",starter:"function topKFrequent(nums,k){\n  // your code\n}",tests:[{args:[[1,1,1,2,2,3],2],expected:[1,2]},{args:[[1],1],expected:[1]}]},
];
export const SCENARIOS=[
 {name:"URL Shortener",scale:"100M redirects/day",need:["Load Balancer","API Gateway","PostgreSQL","Redis Cache","Rate Limiter","Observability"]},
 {name:"Chat App (WhatsApp-like)",scale:"50M DAU, real-time",need:["Load Balancer","API Gateway","Auth","Kafka Queue","Redis Cache","Object Storage","Observability"]},
 {name:"Video Platform",scale:"10M viewers, uploads daily",need:["CDN","Object Storage","Kafka Queue","PostgreSQL","Redis Cache","Load Balancer","Observability"]},
 {name:"E-commerce Checkout",scale:"1M orders/day, payments",need:["API Gateway","Auth","PostgreSQL","Redis Cache","Kafka Queue","Rate Limiter","Observability"]},
];
export const BEHAVIORAL=["Tell me about a conflict with a teammate and how you resolved it.","Describe a production failure you owned. What changed after?","A time you disagreed with your manager — what did you do?","How do you handle ambiguous requirements with a deadline?","Tell me about mentoring someone or raising team quality.","Why should we hire you over a candidate with more years?"];
export function starScaffold(story:string){
 return {situation:`Situation: ${story||"Set the scene — team, product, scale, deadline."}`,task:"Task: What was YOUR responsibility (not the team's)?",action:"Action: 3 steps you took + one trade-off you rejected and why.",result:"Result: Metric before → after + what you learned. End with how it helps this role."};
}
export function negotiation(role:string,current:string,expected:string){
 return [`Opening: "I'm excited about the ${role} role. Based on the scope and market for this level, I'm targeting ${expected||"a package aligned with the role's band"}."`,
  current?`If pressed on current pay: "My current package is ${current}; I'm moving for growth and scope, and I'd like the offer to reflect the role's value."`:"If pressed on current pay: redirect to the role's band and your expected range.",
  "Silence after your number — let them respond first.","Trade, don't concede: base ↔ joining bonus ↔ equity ↔ review in 6 months.","Close: 'If we can meet there, I'm ready to sign and start strong.' Get it in writing."];
}
export function capacity(dau:number,actionsPerUser:number,payloadKB:number){
 const rps=Math.round(dau*actionsPerUser/86400),peak=rps*3;
 const storageGB=Math.round(dau*actionsPerUser*payloadKB/1024/1024*30);
 return {avgRps:rps,peakRps:peak,storagePerMonthGB:storageGB,note:peak>10000?"Needs sharding + heavy caching + async queues.":peak>1000?"Load balancer + cache + read replicas + queue for writes.":"Single region, managed DB + cache is enough to start."};
}
