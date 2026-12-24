# Security Policy

## Reporting
Report vulnerabilities privately to the maintainer via GitHub
(https://github.com/AmnaKhan1323) or LinkedIn. Please do not open a public
issue with exploit details. We aim to acknowledge within 72 hours.

## What is in place today (verifiable in this repo)
- HTTPS + HSTS (2y, preload), strict CSP (`default-src 'self'`, no frames),
  `X-Frame-Options: DENY`, `nosniff`, restrictive Permissions-Policy,
  COOP/CORP same-origin — `next.config.mjs`
- API hardening (`lib/security.ts`): per-IP rate limits (60/min interview &
  GraphQL, 120/min RAG), 64 KB payload cap (413), invalid-JSON 400,
  unknown-action 400, bounded string/number inputs, GraphQL query
  length/depth guards, `Cache-Control: no-store` on API responses
- Candidate data stays on-device by default (localStorage); export + delete
  in the Trust & Security Center; camera/mic checks stop tracks immediately,
  nothing is recorded or uploaded
- Signed candidate links: SHA-256 integrity signature + 7-day expiry,
  verified on open (tamper/expired flagged)
- Anti-cheating enforcement with timestamped violation log and integrity
  score in the decision packet
- Deep health endpoint `/api/health` exercises scoring, skill extraction and
  retrieval engines — "ok" means product logic works

## Honest limits (not claimed)
- No SOC 2 / ISO 27001 / GDPR certification; no third-party pen test yet
- Rate limiting is per-instance in memory; shared Redis limiting is the
  scale-out step (see docs/TRUST_AND_SCALE.md)
- Link signature is an integrity checksum, not identity authentication;
  server-side HMAC + SSO/SAML are enterprise roadmap items
- No web proctor can detect a second device or a person off-camera
- Deterministic rubric scoring, no external LLM; scores are traceable to
  published weights, and a human hiring decision should review the packet
