# AI Interview OS

**Structured hiring, end to end — autonomous interview loops, custom company structures, rubric scoring, decision packets.**
**🚀 Live:** [https://amnakhan1323.github.io/ai-interview-os/](https://amnakhan1323.github.io/ai-interview-os/) · Vercel: [https://ai-interview-os-amna.vercel.app](https://ai-interview-os-amna.vercel.app)

Created by [Amna Khan](https://github.com/AmnaKhan1323) · [LinkedIn](https://www.linkedin.com/in/amna-khan-38843b204) · [Portfolio](https://amnakhan1323.github.io/Portfolio/)

## Platform
Company playbooks (Google/Amazon/Microsoft/Meta/Netflix/Startup) with round-by-round prep plans · skill radar · recruiter scorecard · 7/30/90-day gap plan · mock interview with voice + timer + 6-dimension scoring · 15 FAANG-hard coding problems (LRU/LFU, median of two sorted arrays, word ladder, alien dictionary, regex DP, two-heaps median stream…) with a real test suite, pattern + target complexity + interviewer follow-up each · 12 advanced system-design scenarios (multi-region rate limiter, exactly-once payment ledger, Drive sync, feed fanout, flash-sale booking, metrics pipeline…) with deep-dive questions + capacity calculator · STAR story coach · salary-negotiation script · downloadable report
1. **Resume + JD Analyzer** — skill match %, matched skills, exact gaps to learn next
2. **Mock Interview** — questions generated from *your* JD skills, listen (text-to-speech), speak your answer (speech recognition), instant score /100 with coaching tips
3. **Coding Round (FAANG Hard)** — 15 hard problems, live JavaScript runner with per-test PASS/FAIL in the browser
4. **System Design Builder (advanced)** — 12 FAANG-depth scenarios, pick architecture components, get scored, answer deep-dive questions
5. **RAG Knowledge Search** — grounded answers from a curated interview knowledge base
6. **Progress History** — stored on-device

## 2027 skills used in this project
JavaScript · TypeScript · React · Next.js · Node.js APIs · GraphQL (`/api/graphql`) · Python · FastAPI microservice (`services/fastapi-agent`) · PostgreSQL + Redis (docker-compose) · Microservices · Kafka event design (`services/kafka-events.md`) · Docker · Kubernetes (`infra/k8s`) · AWS-ready Terraform (`infra/terraform`, live on Vercel) · RAG + vector-search design (`/api/rag`) · LangChain/LangGraph agent graph (`agent_graph.py`) · MCP tools (`services/mcp-server`) · System Design · CI/CD (GitHub Actions)

> Architecture: the live platform runs a deterministic scoring/RAG engine — no external model dependency, and every score is traceable to weighted rubric dimensions. The FastAPI/LangGraph/MCP/Kafka/K8s/AWS pieces are production-ready services and manifests in this repo for scale-out.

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

## Enterprise workspace
- **Candidate / Hiring-team modes** with level calibration (SDE-1 → Principal pass bars)
- **Readiness dashboard** — weighted match + loop progress + mock average, next-best-action, session focus-loss (tab-switch) integrity signal
- **Hiring console** — issue a pre-configured candidate link (role/company/level in URL), download the full interview kit (loop, questions, rubric weights), print the scorecard
- **Autonomous interview** — one link runs the full loop: spoken questions, timers with auto-submit, adaptive follow-ups, pass/fail gates, integrity signals, decision packet
- **Custom company builder** — companies define their own rounds, DSA/system-design/role questions and pass bars; every candidate receives the identical structure
- Organized single workspace: Screening → Interview Loop → Live Rounds → Coaching → Knowledge, sticky section nav, accessible focus states, reduced-motion and print styles
- **Trust & Security Center** — on-device data inventory, retention policy, one-click JSON export and delete, local audit log; HTTPS with HSTS, strict CSP, frame denial and restrictive Permissions-Policy headers
- **Signed candidate links** — SHA-256 signature + 7-day expiry, verified automatically on open (tamper/expired links flagged)
- **Anti-cheating enforcement** — in autonomous and custom-company interviews: paste/drop/copy/right-click and devtools shortcuts blocked, tab switches / window blur / fullscreen exits / instant text inserts recorded with timestamps, integrity score (100 − 25/major − 5/minor), 3 major violations terminate the loop as an integrity fail, optional consent-based camera face checks (on-device only, nothing recorded or uploaded), full event log in the decision packet, violations persist across refresh. Honest limit: no web proctor can see a second device or a person off-camera.
- **Proctoring suite** — consent-based camera/mic readiness (nothing recorded or uploaded), fullscreen, tab-switch/paste/copy/right-click/offline/idle/extended-display signals with export
- **Hiring analytics** — funnel, average, at/above-bar rate and per-role breakdown from real on-device sessions only, CSV export
- **Fairness check** — four-fifths (adverse-impact) selection-rate calculator for hiring teams

## Trust, security & scale proof
- **Verify it yourself:** `npm run verify` (10/10 API + security checks) and `npm run load` (local load proof) — see [docs/TRUST_AND_SCALE.md](docs/TRUST_AND_SCALE.md)
- **Measured 2026-12-24 (local, single instance):** 300 analyze requests @ concurrency 20 → 223 req/s, p50 76 ms, p95 201 ms, 0 errors. Local regression numbers, not a production capacity claim.
- **API hardening:** per-IP rate limits, 64 KB payload cap, bounded inputs, GraphQL depth guard, no-store API responses, deep `/api/health` that exercises the engines
- **Security policy + honest limits:** [SECURITY.md](SECURITY.md) — no SOC 2/pen-test claimed; roadmap labelled as roadmap
