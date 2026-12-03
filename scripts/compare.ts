/**
 * Compare models on QuoteRep's 3 jobs, using the same 20 buyer requests (scripts/cases.ts).
 *
 *   npx tsx scripts/compare.ts
 *
 * Keys (any you have; missing providers are skipped):
 *   NEBIUS_API_KEY  · OPENAI_API_KEY  · ANTHROPIC_API_KEY
 * Models (comma lists, optional — defaults below):
 *   NEBIUS_MODELS   e.g. "nvidia/...Nemotron...,Qwen/..."   (get exact IDs: npx tsx scripts/list-models.ts)
 *   OPENAI_MODELS   default "gpt-4.1,gpt-4.1-mini"
 *   ANTHROPIC_MODELS default "claude-sonnet-5-5,claude-haiku-5-5"
 * Prices: fill scripts/prices.json (USD per 1M tokens, from each pricing page) to get a cost column.
 *
 * Tests per model:
 *   1) Extract  — model reads the buyer message, code checks specs   → right product?
 *   2) Alone    — model picks a product from the catalogue by itself  → right product?
 *   3) Agent    — model runs the full QuoteRep agent loop             → right final decision?
 */
import { readFileSync, writeFileSync } from "fs";
import OpenAI from "openai";
import { CATALOG } from "../lib/catalog";
import { buildCard, EMPTY_REQ } from "../lib/engine";
import { extractRequirements } from "../lib/llm";
import { runAgent } from "../lib/agent";
import { CASES } from "./cases";

type Contender = { provider: string; model: string; client: OpenAI };
type Tally = { ok: number; err: number; ms: number; tin: number; tout: number; n: number };
const blank = (): Tally => ({ ok: 0, err: 0, ms: 0, tin: 0, tout: 0, n: 0 });

const list = (v: string | undefined, d: string) => (v || d).split(",").map((x) => x.trim()).filter(Boolean);
const contenders: Contender[] = [];
if (process.env.NEBIUS_API_KEY) {
  const c = new OpenAI({ baseURL: process.env.NEBIUS_BASE_URL || "https://api.tokenfactory.nebius.com/v1/", apiKey: process.env.NEBIUS_API_KEY });
  for (const m of list(process.env.NEBIUS_MODELS, "nvidia/Llama-3_3-Nemotron-Super-49B-v1_5,Qwen/Qwen3-235B-A22B-Instruct-2507"))
    contenders.push({ provider: "Nebius", model: m, client: c });
}
if (process.env.OPENAI_API_KEY) {
  const c = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  for (const m of list(process.env.OPENAI_MODELS, "gpt-4.1,gpt-4.1-mini")) contenders.push({ provider: "OpenAI", model: m, client: c });
}
if (process.env.ANTHROPIC_API_KEY) {
  // Anthropic's OpenAI-compatible endpoint
  // Newer Claude models reject `temperature`, so strip it from every request.
  const c = new OpenAI({
    baseURL: "https://api.anthropic.com/v1/",
    apiKey: process.env.ANTHROPIC_API_KEY,
    fetch: async (url: any, init?: any) => {
      if (init?.body && typeof init.body === "string") {
        const b = JSON.parse(init.body);
        delete b.temperature;
        init = { ...init, body: JSON.stringify(b) };
      }
      return fetch(url, init);
    },
  });
  for (const m of list(process.env.ANTHROPIC_MODELS, "claude-sonnet-5-5,claude-haiku-5-5")) contenders.push({ provider: "Anthropic", model: m, client: c });
}
if (!contenders.length) {
  console.log("No API keys set. Set NEBIUS_API_KEY, OPENAI_API_KEY and/or ANTHROPIC_API_KEY.");
  process.exit(1);
}

let prices: Record<string, [number, number]> = {};
try {
  prices = JSON.parse(readFileSync(new URL("./prices.json", import.meta.url), "utf8"));
} catch {}

const expected = (truth: any) => buildCard(truth).best?.product.id ?? "ENGINEER";
const catalogText = JSON.stringify(
  CATALOG.map(({ id, maxPressureBar, maxFlowM3h, maxTempC, foodGrade, atex, priceEur }) => ({ id, maxPressureBar, maxFlowM3h, maxTempC, foodGrade, atex, priceEur }))
);
const stripThink = (s: string) => s.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/^[\s\S]*?<\/think>/, "");

async function pool<T>(items: T[], n: number, fn: (x: T, i: number) => Promise<void>) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } }));
}

async function testExtract(c: Contender, t: Tally, fails: string[]) {
  await pool(CASES, 4, async (cs) => {
    t.n++;
    try {
      const { req, stat } = await extractRequirements([{ role: "user", content: cs.msg }], EMPTY_REQ, c.model, c.client);
      const got = buildCard(req).best?.product.id ?? "ENGINEER";
      t.ms += stat.ms; t.tin += stat.tokensIn; t.tout += stat.tokensOut;
      if (got === expected(cs.truth)) t.ok++; else fails.push(`extract: "${cs.msg.slice(0, 40)}…" → ${got} (want ${expected(cs.truth)})`);
    } catch (e: any) { t.err++; fails.push(`extract error: ${e?.message?.slice(0, 80)}`); }
  });
}

async function testAlone(c: Contender, t: Tally, fails: string[]) {
  await pool(CASES, 4, async (cs) => {
    t.n++;
    const t0 = Date.now();
    try {
      const res = await c.client.chat.completions.create({
        model: c.model, temperature: 0, max_tokens: 2000,
        messages: [
          { role: "system", content: `You are a pump sales engineer. Catalogue (JSON): ${catalogText}\nPick the cheapest-fitting product whose maxPressureBar, maxFlowM3h and maxTempC are all >= the requirement, with foodGrade/atex if required. Convert units if needed. If none fits answer ENGINEER. Answer with ONLY the product id or ENGINEER.` },
          { role: "user", content: cs.msg },
        ],
      });
      const raw = stripThink(res.choices[0]?.message?.content || "").trim().toUpperCase();
      const ids = [...CATALOG.map((p) => p.id), "ENGINEER"].sort((a, b) => b.length - a.length);
      const got = ids.find((id) => raw.includes(id)) ?? raw.slice(0, 14);
      t.ms += Date.now() - t0; t.tin += res.usage?.prompt_tokens || 0; t.tout += res.usage?.completion_tokens || 0;
      if (got === expected(cs.truth)) t.ok++; else fails.push(`alone: "${cs.msg.slice(0, 40)}…" → ${got} (want ${expected(cs.truth)})`);
    } catch (e: any) { t.err++; fails.push(`alone error: ${e?.message?.slice(0, 80)}`); }
  });
}

async function testAgent(c: Contender, t: Tally, extra: { blocked: number; steps: number }, fails: string[]) {
  await pool(CASES, 3, async (cs) => {
    t.n++;
    try {
      const want = expected(cs.truth);
      const r = await runAgent([{ role: "user", content: cs.msg }], cs.truth as any, true, { model: c.model, client: c.client });
      const final = r.trace[r.trace.length - 1];
      const got = final?.tool === "recommend" ? final.input : final?.tool === "escalate" ? "ENGINEER" : final?.tool || "none";
      extra.blocked += r.trace.filter((x) => x.tool === "guardrail").length;
      extra.steps += r.stats.length;
      for (const s of r.stats) { t.ms += s.ms; t.tin += s.tokensIn; t.tout += s.tokensOut; }
      if (got === want) t.ok++; else fails.push(`agent: "${cs.msg.slice(0, 40)}…" → ${got} (want ${want})`);
    } catch (e: any) { t.err++; fails.push(`agent error: ${e?.message?.slice(0, 80)}`); }
  });
}

const pct = (t: Tally) => `${t.ok}/${t.n}`;
const avg = (t: Tally) => (t.n ? `${(t.ms / t.n / 1000).toFixed(2)}s` : "—");
function cost(model: string, t: Tally) {
  const p = prices[model];
  if (!p || !t.n) return "—";
  return `$${(((t.tin / t.n) * p[0] + (t.tout / t.n) * p[1]) / 1e6 * 1000).toFixed(2)}`;
}

(async () => {
  const rows: string[] = [];
  const failLog: string[] = [];
  for (const c of contenders) {
    console.log(`\n▶ ${c.provider} · ${c.model}`);
    const ex = blank(), al = blank(), ag = blank();
    const extra = { blocked: 0, steps: 0 };
    const fails: string[] = [];
    await testExtract(c, ex, fails);
    console.log(`  extract  ${pct(ex)}  ${avg(ex)}`);
    await testAlone(c, al, fails);
    console.log(`  alone    ${pct(al)}  ${avg(al)}`);
    await testAgent(c, ag, extra, fails);
    console.log(`  agent    ${pct(ag)}  ${avg(ag)}  (guardrail blocks: ${extra.blocked})`);
    rows.push(`| ${c.provider} | ${c.model} | **${pct(ag)}** | ${avg(ag)} | ${(extra.steps / Math.max(1, ag.n)).toFixed(1)} | ${extra.blocked} | ${cost(c.model, ag)} | ${pct(ex)} | ${cost(c.model, ex)} | ${pct(al)} | ${ex.err + al.err + ag.err} |`);
    failLog.push(`### ${c.model}\n${fails.length ? fails.map((f) => `- ${f}`).join("\n") : "- no mistakes"}`);
  }
  const md = [
    `# Model comparison — ${CASES.length} buyer requests with known answers`,
    "",
    "| Provider | Model | Agent: right decision | Agent: time per request | Agent: steps | Guardrail blocks | Agent: cost / 1,000 | Extract + code checks | Extract: cost / 1,000 | Model alone | Errors |",
    "|---|---|---|---|---|---|---|---|---|---|---|",
    ...rows,
    "",
    "**Agent** = full QuoteRep loop (plan → search → check → recommend or escalate). **Extract + code checks** = model reads the request, code picks. **Model alone** = model picks from the catalogue with no checks.",
    "Costs use scripts/prices.json (USD per 1M tokens); “—” means no price set.",
    "",
    "## Mistakes",
    ...failLog,
  ].join("\n");
  writeFileSync("compare-results.md", md + "\n");
  console.log("\n" + rows.join("\n") + "\n\nSaved to compare-results.md");
})();
