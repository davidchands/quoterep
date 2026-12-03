/**
 * The QuoteRep agent. Nemotron is the decision-maker: each turn it plans,
 * calls catalogue tools, and must end with ONE final action:
 *   ask_buyer · recommend · escalate
 * Guardrail: a "recommend" is only accepted if the product passes every
 * spec check in code. Otherwise the agent is told why and must try again.
 */
import { CATALOG } from "./catalog";
import { buildCard, checkProduct, findMatches, missingFields, QuoteCard, Requirements } from "./engine";
import { AGENT_MODEL, buyerLanguage, CallStat, client, Msg, temp } from "./llm";
import { COMPANY } from "./catalog";

export type TraceStep = { tool: string; input: string; output: string; ok: boolean };

export type AgentResult = {
  reply: string;
  card: QuoteCard;
  trace: TraceStep[];
  stats: CallStat[];
};

const MAX_STEPS = 5;

function systemPrompt(req: Requirements, lang: string) {
  return `You are QuoteRep, the AI sales engineer on the website of ${COMPANY.name} (${COMPANY.tagline}).
Goal: turn the buyer's request into a complete, correct quote request for the sales team.

CURRENT BUYER REQUIREMENTS (already extracted from the chat):
${JSON.stringify(req)}
STILL MISSING: ${JSON.stringify(missingFields(req))}

CHECKED CATALOGUE MATCHES for these requirements (already searched and checked against the datasheets; first = best fit):
${matchesText(req)}

TOOLS (call one per step):
- search_catalog {pressureBar, flowM3h, tempC, foodGrade, atex}: returns the best-fitting products, checked against the datasheets.
- check_product {id}: checks one product against the requirements.
FINAL ACTIONS (end the turn with exactly one):
- ask_buyer {message}: ask for at most TWO missing values. Use when pressure, flow or temperature is unknown.
- recommend {id, message}: recommend a product that passed every check. Mention the key checks and cite its datasheet. If quantity or country is still missing, ask for it in the same message.
- escalate {reason, message}: when no catalogue product fits. Tell the buyer a Kraus engineer will review it. Never suggest a product then.

RULES:
- Usually you can decide in ONE step using the CHECKED CATALOGUE MATCHES above. Only call a tool if you need something they don't show.
- Decide based on the CURRENT requirements, not on earlier questions in the chat. If the buyer asks for the quote and there is a match, recommend it.
- Only escalate when the CHECKED CATALOGUE MATCHES say no product fits.
- Pick the best match for the application: e.g. bronze for seawater, stainless for food. Otherwise prefer the first match.
- Use ONLY facts from the matches or the tools. Never invent specs, products, certifications or prices.
- Write "message" in ${lang} only, because that is the language the buyer used. Max 80 words. Plain text.
- In your first reply of the conversation, say once that you are an AI assistant.
- Respond with ONE JSON object and nothing else:
  {"thought": "<one short sentence>", "tool": "<tool name>", "args": { ... }}`;
}

function matchesText(req: Requirements) {
  if (req.pressureBar == null || req.flowM3h == null || req.tempC == null) return "Not searched yet: pressure, flow and temperature are needed first.";
  const m = findMatches(req, 3);
  if (!m.length) return "NO catalogue product fits these requirements.";
  return m
    .map((x) => `- ${x.product.id} (${x.product.name}): max ${x.product.maxPressureBar} bar / ${x.product.maxFlowM3h} m³/h / ${x.product.maxTempC} °C, ${x.product.material}${x.product.foodGrade ? ", food-certified" : ""}${x.product.atex ? ", ATEX" : ""}, list €${x.product.priceEur}, ${x.product.leadTimeWeeks} weeks, source ${x.product.datasheet}. All checks pass.`)
    .join("\n");
}

function parseAction(s: string): { thought?: string; tool?: string; args?: any } | null {
  const clean = s.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/^[\s\S]*?<\/think>/, "").replace(/```json|```/g, "");
  const a = clean.indexOf("{");
  const b = clean.lastIndexOf("}");
  if (a === -1 || b === -1) return null;
  try {
    return JSON.parse(clean.slice(a, b + 1));
  } catch {
    return null;
  }
}

const fmtMatch = (id: string, checks: { label: string; ok: boolean; spec: string }[]) =>
  `${id}: ${checks.map((c) => `${c.label} ${c.ok ? "✓" : "✗"}`).join(", ") || "no checks yet"}`;

export async function runAgent(
  history: Msg[],
  req: Requirements,
  first: boolean,
  opts: { model?: string; client?: ReturnType<typeof client> } = {}
): Promise<AgentResult> {
  const c = opts.client || client();
  const model = opts.model || AGENT_MODEL;
  const trace: TraceStep[] = [];
  const stats: CallStat[] = [];
  const scratch: { role: "system" | "user" | "assistant"; content: string }[] = [
    { role: "system", content: systemPrompt(req, buyerLanguage(history)) },
    ...history,
    { role: "user", content: first ? "(This is your first reply in the conversation.) Decide your next step as JSON." : "Decide your next step as JSON." },
  ];

  // The catalogue search is done in code up front, so the agent can usually decide in one call.
  if (req.pressureBar != null && req.flowM3h != null && req.tempC != null) {
    const pre = findMatches(req, 3);
    trace.push({ tool: "search_catalog", input: summarize(req), output: pre.length ? `${pre.length} match: ${pre.map((m) => m.product.id).join(", ")}` : "no match", ok: pre.length > 0 });
  }

  for (let step = 0; step < MAX_STEPS; step++) {
    const t0 = Date.now();
    const res = await c.chat.completions.create({ model, ...temp(model, 0.2), max_tokens: 2500, messages: scratch });
    stats.push({ model, ms: Date.now() - t0, tokensIn: res.usage?.prompt_tokens || 0, tokensOut: res.usage?.completion_tokens || 0 });
    const raw = res.choices[0]?.message?.content || "";
    const action = parseAction(raw);
    if (!action?.tool) throw new Error("Agent returned no valid action");
    scratch.push({ role: "assistant", content: JSON.stringify(action) });
    const args = action.args || {};

    if (action.tool === "search_catalog") {
      const r2: Requirements = { ...req, ...pick(args, ["pressureBar", "flowM3h", "tempC", "foodGrade", "atex"]) };
      const matches = findMatches(r2, 3);
      const out = matches.length
        ? matches.map((m) => `${m.product.id} (${m.product.name}, max ${m.product.maxPressureBar} bar / ${m.product.maxFlowM3h} m³/h / ${m.product.maxTempC} °C, ${m.product.material}, list €${m.product.priceEur}, ${m.product.leadTimeWeeks} weeks, source ${m.product.datasheet})`).join("; ")
        : "No catalogue product fits these requirements.";
      trace.push({ tool: "search_catalog", input: summarize(r2), output: matches.length ? `${matches.length} match: ${matches.map((m) => m.product.id).join(", ")}` : "no match", ok: matches.length > 0 });
      scratch.push({ role: "user", content: `TOOL RESULT search_catalog: ${out}` });
      continue;
    }

    if (action.tool === "check_product") {
      const p = CATALOG.find((x) => x.id === args.id);
      const out = p ? fmtMatch(p.id, checkProduct(p, req)) : `Unknown product id ${args.id}`;
      trace.push({ tool: "check_product", input: String(args.id), output: out, ok: !!p && checkProduct(p, req).every((x) => x.ok) });
      scratch.push({ role: "user", content: `TOOL RESULT check_product: ${out}` });
      continue;
    }

    if (action.tool === "recommend") {
      const p = CATALOG.find((x) => x.id === args.id);
      const checks = p ? checkProduct(p, req) : [];
      const valid = !!p && checks.length > 0 && checks.every((x) => x.ok);
      if (!valid) {
        // Guardrail: the model tried to recommend something that fails the datasheet check.
        trace.push({ tool: "guardrail", input: `recommend ${args.id}`, output: "Blocked: product fails the datasheet check", ok: false });
        scratch.push({ role: "user", content: `TOOL RESULT: REJECTED. ${args.id} does not pass the datasheet checks (${p ? fmtMatch(p.id, checks) : "unknown id"}). Search again or escalate.` });
        continue;
      }
      trace.push({ tool: "recommend", input: p!.id, output: "All spec checks passed", ok: true });
      return { reply: String(args.message || ""), card: buildCard(req, p!.id), trace, stats };
    }

    if (action.tool === "escalate") {
      trace.push({ tool: "escalate", input: String(args.reason || "").slice(0, 80), output: "Flagged for a Kraus engineer", ok: true });
      const card = buildCard(req);
      return { reply: String(args.message || ""), card: { ...card, engineerReview: true, status: "engineer", engineerReason: String(args.reason || card.engineerReason || "Outside catalogue range."), best: null, estValueEur: null }, trace, stats };
    }

    if (action.tool === "ask_buyer") {
      trace.push({ tool: "ask_buyer", input: `missing: ${missingFields(req).slice(0, 2).join(", ") || "—"}`, output: "Question sent to buyer", ok: true });
      return { reply: String(args.message || ""), card: buildCard(req), trace, stats };
    }

    scratch.push({ role: "user", content: `Unknown tool "${action.tool}". Use one of: search_catalog, check_product, ask_buyer, recommend, escalate.` });
  }
  throw new Error("Agent did not finish within the step limit");
}

function pick(o: any, keys: string[]) {
  const r: any = {};
  for (const k of keys) if (o[k] !== undefined && o[k] !== null) r[k] = o[k];
  return r;
}

export function summarize(r: Requirements) {
  return [
    r.pressureBar != null && `${r.pressureBar} bar`,
    r.flowM3h != null && `${r.flowM3h} m³/h`,
    r.tempC != null && `${r.tempC} °C`,
    r.foodGrade && "food-grade",
    r.atex && "ATEX",
  ].filter(Boolean).join(", ") || "no specs yet";
}

/** Offline trace that mirrors what the agent does, for the no-network fallback. */
export function offlineTrace(card: QuoteCard): TraceStep[] {
  const r = card.req;
  const techKnown = r.pressureBar != null && r.flowM3h != null && r.tempC != null;
  if (!techKnown) return [{ tool: "ask_buyer", input: `missing: ${card.missing.slice(0, 2).join(", ")}`, output: "Question sent to buyer", ok: true }];
  const steps: TraceStep[] = [
    { tool: "search_catalog", input: summarize(r), output: card.best ? `${1 + card.alternatives.length} match: ${[card.best, ...card.alternatives].map((m) => m.product.id).join(", ")}` : "no match", ok: !!card.best },
  ];
  if (card.best) steps.push({ tool: "recommend", input: card.best.product.id, output: "All spec checks passed", ok: true });
  else steps.push({ tool: "escalate", input: "outside catalogue range", output: "Flagged for a Kraus engineer", ok: true });
  return steps;
}
