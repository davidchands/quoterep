/**
 * QuoteRep evaluation — run:  npm run eval
 *
 * Compares on 20 simulated buyer requests:
 *   A) QuoteRep pipeline:  open model extracts requirements → code checks specs
 *   B) LLM-only baseline:  same model gets the whole catalogue and picks a product itself
 *   C) (optional) closed-model baseline: set OPENAI_API_KEY to run A+B on GPT too
 *
 * Env: NEBIUS_API_KEY, EXTRACT_MODEL, AGENT_MODEL, OPENAI_API_KEY (optional), OPENAI_MODEL (optional)
 * Prices (USD per 1M tokens) — fill in from the pricing pages before presenting:
 *   PRICE_IN_OPEN, PRICE_OUT_OPEN, PRICE_IN_CLOSED, PRICE_OUT_CLOSED
 */
import { writeFileSync } from "fs";
import OpenAI from "openai";
import { CATALOG } from "../lib/catalog";
import { buildCard, EMPTY_REQ } from "../lib/engine";
import { client, EXTRACT_MODEL, extractRequirements, PROVIDER } from "../lib/llm";
import { CASES } from "./cases";

type Row = { name: string; correct: number; total: number; avgMs: number; tokIn: number; tokOut: number; costPer1k: number | null };

const expected = (truth: any) => buildCard(truth).best?.product.id ?? "ENGINEER";
const catalogText = JSON.stringify(
  CATALOG.map(({ id, maxPressureBar, maxFlowM3h, maxTempC, foodGrade, atex, priceEur }) => ({ id, maxPressureBar, maxFlowM3h, maxTempC, foodGrade, atex, priceEur }))
);

async function runPipeline(name: string, model: string, c: OpenAI, pIn?: number, pOut?: number): Promise<Row> {
  let correct = 0, ms = 0, tIn = 0, tOut = 0;
  for (const cs of CASES) {
    try {
      const { req, stat } = await extractRequirements([{ role: "user", content: cs.msg }], EMPTY_REQ, model, c);
      const got = buildCard(req).best?.product.id ?? "ENGINEER";
      const ok = got === expected(cs.truth);
      if (ok) correct++;
      ms += stat.ms; tIn += stat.tokensIn; tOut += stat.tokensOut;
      console.log(`${ok ? "✓" : "✗"} [${name}] ${got.padEnd(12)} expected ${expected(cs.truth).padEnd(12)} ${cs.msg.slice(0, 45)}`);
    } catch (e: any) {
      console.log(`✗ [${name}] ERROR ${e?.message}`);
    }
  }
  return row(name, correct, ms, tIn, tOut, pIn, pOut);
}

async function runLlmOnly(name: string, model: string, c: OpenAI, pIn?: number, pOut?: number): Promise<Row> {
  let correct = 0, ms = 0, tIn = 0, tOut = 0;
  for (const cs of CASES) {
    const t0 = Date.now();
    try {
      const res = await c.chat.completions.create({
        model,
        temperature: 0,
        max_tokens: 1500,
        messages: [
          {
            role: "system",
            content: `You are a pump sales engineer. Catalogue (JSON): ${catalogText}
Pick the cheapest-fitting product whose maxPressureBar, maxFlowM3h and maxTempC are all >= the requirement, with foodGrade/atex if required.
If none fits answer ENGINEER. Answer with ONLY the product id or ENGINEER.`,
          },
          { role: "user", content: cs.msg },
        ],
      });
      const raw = (res.choices[0]?.message?.content || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
      const ids = [...CATALOG.map((p) => p.id), "ENGINEER"].sort((a, b) => b.length - a.length);
      const got = ids.find((id) => raw.toUpperCase().includes(id)) ?? raw.slice(0, 12);
      const ok = got === expected(cs.truth);
      if (ok) correct++;
      ms += Date.now() - t0; tIn += res.usage?.prompt_tokens || 0; tOut += res.usage?.completion_tokens || 0;
      console.log(`${ok ? "✓" : "✗"} [${name}] ${String(got).padEnd(12)} expected ${expected(cs.truth).padEnd(12)} ${cs.msg.slice(0, 45)}`);
    } catch (e: any) {
      console.log(`✗ [${name}] ERROR ${e?.message}`);
    }
  }
  return row(name, correct, ms, tIn, tOut, pIn, pOut);
}

function row(name: string, correct: number, ms: number, tIn: number, tOut: number, pIn?: number, pOut?: number): Row {
  const n = CASES.length;
  const costPer1k = pIn != null && pOut != null ? ((tIn / n) * pIn + (tOut / n) * pOut) / 1e6 * 1000 : null;
  return { name, correct, total: n, avgMs: Math.round(ms / n), tokIn: Math.round(tIn / n), tokOut: Math.round(tOut / n), costPer1k };
}

const num = (v?: string) => (v ? Number(v) : undefined);

// Without a key every request fails, and the 0/20 table would replace the saved results.
if (PROVIDER === "none") {
  console.log("No API key set. Set NEBIUS_API_KEY or OPENAI_API_KEY.");
  process.exit(1);
}

(async () => {
  const rows: Row[] = [];
  const open = client();
  const pin = num(process.env.PRICE_IN_OPEN), pout = num(process.env.PRICE_OUT_OPEN);
  rows.push(await runPipeline(`QuoteRep (${EXTRACT_MODEL.split("/").pop()} + code checks)`, EXTRACT_MODEL, open, pin, pout));
  rows.push(await runLlmOnly(`LLM-only (${EXTRACT_MODEL.split("/").pop()})`, EXTRACT_MODEL, open, pin, pout));

  if (process.env.OPENAI_API_KEY) {
    const gpt = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const m = process.env.OPENAI_MODEL || "gpt-4.1";
    const cin = num(process.env.PRICE_IN_CLOSED), cout = num(process.env.PRICE_OUT_CLOSED);
    rows.push(await runPipeline(`QuoteRep pipeline on ${m}`, m, gpt, cin, cout));
    rows.push(await runLlmOnly(`LLM-only (${m})`, m, gpt, cin, cout));
  }

  const md = [
    "| Setup | Correct product | Avg latency | Tokens in/out | Cost per 1,000 requests |",
    "|---|---|---|---|---|",
    ...rows.map((r) => `| ${r.name} | ${r.correct}/${r.total} (${Math.round((r.correct / r.total) * 100)}%) | ${(r.avgMs / 1000).toFixed(2)}s | ${r.tokIn}/${r.tokOut} | ${r.costPer1k != null ? "$" + r.costPer1k.toFixed(2) : "set PRICE_* env"} |`),
  ].join("\n");
  console.log("\n" + md);
  writeFileSync("eval-results.md", md + "\n");
  console.log("\nSaved to eval-results.md");
})();
