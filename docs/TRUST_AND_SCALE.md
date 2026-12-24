# Trust, Security & Scale — proof, not promises

Everything below is either verifiable in this repo / on the live site, or
explicitly labelled a target/roadmap item. No invented customers, counts or
certifications.

## Proof you can run yourself
```bash
npm run build && npm start
npm run verify   # 10/10 API + security checks (health, match math, scoring,
                 # 400/413 rejection, RAG grounding, GraphQL depth guard,
                 # security headers) — scripts/verify.mjs
npm run load     # local load proof — scripts/load.mjs
curl https://ai-interview-os-amna.vercel.app/api/health
```

### Measured (2026-12-24, local single instance, Node 24, unique client IP
per request so the per-IP rate limit does not mask engine capacity)
- Verify suite: **10/10 passed**
- Load: 300 analyze requests @ concurrency 20 → **223 req/s, p50 76 ms,
  p95 201 ms, max 358 ms, 0 errors**
- These are local numbers for regression tracking, **not** a production
  capacity claim. Re-run `npm run load` on target hardware before quoting.

## Why it scales (architecture)
- Stateless Next.js API routes; deterministic engine = no model latency,
  no per-request vendor cost, identical inputs → identical scores
  (auditability a hiring committee can defend)
- Horizontal scale: Vercel/serverless today; Docker + Kubernetes manifests
  (`infra/k8s`) and AWS Terraform (`infra/terraform`) in repo
- Data path ready: PostgreSQL + Redis (docker-compose), Kafka event design
  (`services/kafka-events.md`), FastAPI/LangGraph agent service, MCP tools
- Abuse controls at the edge of every route: rate limit, payload cap,
  input bounds (see SECURITY.md)

## Scale-out roadmap (labelled, not yet live)
1. Shared Redis rate limiting + signed-link HMAC with server secret
2. Postgres persistence for sessions/decision packets + object storage
3. SSO/SAML, RBAC, tenant isolation, audit-log shipping (SIEM)
4. Queue-backed scoring workers (Kafka) for burst hiring drives
5. Independent pen test, then SOC 2 Type I → II; GDPR DPA + data residency
6. Bias audits on real outcome data + adverse-impact monitoring
   (four-fifths calculator already ships in the Trust Center)

## Fairness & decision policy
- Published rubric weights; every score decomposes into dimensions
- Four-fifths (adverse-impact) calculator for hiring teams
- The platform produces a decision *packet*; final hire/no-hire stays a
  human, accountable decision
