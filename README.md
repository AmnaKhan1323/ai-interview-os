# AI Interview OS

**Your personal interview coach — resume + JD in, interview-ready out.**
Built by [Amna Khan](https://github.com/AmnaKhan1323) · [LinkedIn](https://www.linkedin.com/in/amna-khan-38843b204) · [Portfolio](https://amnakhan1323.github.io/Portfolio/)

## What it does (100% free, no sign-up) — Advanced Edition
Company playbooks (Google/Amazon/Microsoft/Meta/Netflix/Startup) with round-by-round prep plans · skill radar · recruiter scorecard · 7/30/90-day gap plan · mock interview with voice + timer + 6-dimension scoring · 15 FAANG-hard coding problems (LRU/LFU, median of two sorted arrays, word ladder, alien dictionary, regex DP, two-heaps median stream…) with a real test suite, pattern + target complexity + interviewer follow-up each · 12 advanced system-design scenarios (multi-region rate limiter, exactly-once payment ledger, Drive sync, feed fanout, flash-sale booking, metrics pipeline…) with deep-dive questions + capacity calculator · STAR story coach · salary-negotiation script · downloadable report
1. **Resume + JD Analyzer** — skill match %, matched skills, exact gaps to learn next
2. **Mock Interview** — questions generated from *your* JD skills, listen (text-to-speech), speak your answer (speech recognition), instant score /100 with coaching tips
3. **Coding Round (FAANG Hard)** — 15 hard problems, live JavaScript runner with per-test PASS/FAIL in the browser
4. **System Design Builder (advanced)** — 12 FAANG-depth scenarios, pick architecture components, get scored, answer deep-dive questions
5. **RAG Knowledge Search** — grounded answers from a curated interview knowledge base
6. **Progress History** — saved on-device, no account needed

## 2027 skills used in this project
JavaScript · TypeScript · React · Next.js · Node.js APIs · GraphQL (`/api/graphql`) · Python · FastAPI microservice (`services/fastapi-agent`) · PostgreSQL + Redis (docker-compose) · Microservices · Kafka event design (`services/kafka-events.md`) · Docker · Kubernetes (`infra/k8s`) · AWS-ready Terraform (`infra/terraform`, live demo on free Vercel) · RAG + vector-search design (`/api/rag`) · LangChain/LangGraph agent graph (`agent_graph.py`) · MCP tools (`services/mcp-server`) · System Design · CI/CD (GitHub Actions)

> Honest architecture note: the live free demo runs the full product on Vercel with a deterministic scoring/RAG engine (works with zero API keys, zero cost). The FastAPI/LangGraph/MCP/Kafka/K8s/AWS pieces are production-ready services & manifests in this repo for scaling beyond the free tier.

## Run locally
```bash
npm install && npm run dev   # http://localhost:3000
docker compose up            # web + FastAPI agent + Postgres + Redis
```

## API
- `POST /api/interview` — `{resume, jd, role, company}` → match, gaps, questions · `{action:"score", question, answer}` → score + tips
- `POST /api/graphql` — `{ "query": "{ skills }" }`
- `GET /api/rag?q=kafka` · `GET /api/health`
## Every tech role, full interview loop
Frontend, Backend, Full-Stack, AI Engineer, ML Engineer, Data Scientist, Data Engineer, Data Analyst, DevOps/SRE, QA/SDET, Mobile, Security, Cloud Architect, Product Manager, UI/UX, Blockchain/Web3, Embedded, Game Developer — each with its own loop (HR screen → role-specific OA/coding/deep-dive/design/debug → behavioral → managerial → bar raiser → director → HR final), pass-to-unlock progression and per-role saved progress.

## Enterprise workspace (latest)
- **Candidate / Hiring-team modes** with level calibration (SDE-1 → Principal pass bars)
- **Readiness dashboard** — weighted match + loop progress + mock average, next-best-action, session focus-loss (tab-switch) integrity signal
- **Hiring console** — copy a pre-configured candidate link (role/company/level in URL), download a full interview kit (loop, questions, rubric weights), print scorecard
- Organized single workspace: Screening → Interview Loop → Live Rounds → Coaching → Knowledge, sticky section nav, accessible focus states, reduced-motion and print styles
