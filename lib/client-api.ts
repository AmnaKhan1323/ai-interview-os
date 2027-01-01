// Client-side replica of the /api/interview, /api/rag and /api/health route
// logic, used when the app is served as a static copy (GitHub Pages) where
// API routes cannot run. The engine is pure TypeScript, so results match
// the server exactly. On Vercel the real API routes are used first.
import { extractSkills, questionsFor, scoreAnswer, ragSearch, SKILLS } from "@/lib/engine";
import { radar, learningPlan, interviewPlan, scoreDimensions, starScaffold, negotiation, capacity, BEHAVIORAL } from "@/lib/advanced";

const str = (v: any, max = 20000) => (typeof v === "string" ? v.slice(0, max) : "");
const num = (v: any, min: number, max: number, dflt: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
};

export function clientInterview(b: any): any {
  const action = str(b?.action, 32);
  if (action === "score") {
    const a = str(b.answer, 8000), q = str(b.question, 2000);
    const base = scoreAnswer(a, q);
    return { ...base, dimensions: scoreDimensions(a, q, base.score) };
  }
  if (action === "star") return starScaffold(str(b.story, 8000));
  if (action === "negotiate") return { script: negotiation(str(b.role, 120) || "this", str(b.current, 120), str(b.expected, 120)) };
  if (action === "capacity") return capacity(num(b.dau, 1, 1e10, 1000000), num(b.actions, 1, 10000, 20), num(b.payloadKB, 0.1, 10000, 2));
  const resumeSkills = extractSkills(str(b?.resume));
  const jdSkills = extractSkills(str(b?.jd));
  const matched = jdSkills.filter((s) => resumeSkills.includes(s));
  const gaps = jdSkills.filter((s) => !resumeSkills.includes(s));
  const match = jdSkills.length ? Math.round((matched.length / jdSkills.length) * 100) : 0;
  const company = str(b?.company, 120) || "Startup / Product Co";
  return {
    resumeSkills, jdSkills, matched, gaps, match,
    questions: questionsFor(jdSkills.length ? jdSkills : resumeSkills, str(b?.role, 120) || "Full-Stack Engineer", company),
    behavioral: BEHAVIORAL, radar: radar(resumeSkills, jdSkills),
    plan: interviewPlan(company, match, gaps), learning: learningPlan(gaps),
    verdict: match >= 85 ? "Strong hire signal — interview-ready, polish speed + stories"
      : match >= 70 ? "Hire-leaning — close top gaps, mock weekly"
      : match >= 50 ? "Mixed — build proof for gaps before applying"
      : "Not yet — follow 7/30/90 plan, then re-analyze",
  };
}

export function clientRag(q: string) {
  const query = str(q || "system design", 200);
  return { query, results: ragSearch(query) };
}

export function clientHealth() {
  const t0 = Date.now();
  const checks = {
    skills: SKILLS.length > 0 && extractSkills("React TypeScript Node.js").length === 3,
    scoring: scoreAnswer("First I built a production React app, then cut latency 40% for 500 users because caching helped.", "Tell me about a project").score > 0,
    retrieval: ragSearch("kafka").length > 0,
  };
  const ok = Object.values(checks).every(Boolean);
  return { ok, service: "AI Interview OS", version: "1.1.0", checks,
    engine: "deterministic rubric (no external model dependency)",
    latencyMs: Date.now() - t0, time: new Date().toISOString() };
}

// POST /api/interview with static-copy fallback.
export async function postInterview(body: any): Promise<any> {
  try {
    const r = await fetch("/api/interview", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } catch {
    return clientInterview(body);
  }
}
