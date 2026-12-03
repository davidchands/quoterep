import OpenAI from "openai";
import { COMPANY } from "./catalog";
import { EMPTY_REQ, QuoteCard, Requirements } from "./engine";

// ── Models on Nebius Token Factory ─────────────────────────────────────────
// Check exact IDs at https://tokenfactory.nebius.com/models and set them in .env
// Provider: Nebius Token Factory if NEBIUS_API_KEY is set, otherwise OpenAI if OPENAI_API_KEY is set.
export const PROVIDER: "nebius" | "openai" | "none" = process.env.NEBIUS_API_KEY ? "nebius" : process.env.OPENAI_API_KEY ? "openai" : "none";
export const EXTRACT_MODEL =
  process.env.EXTRACT_MODEL || (PROVIDER === "openai" ? "gpt-4.1-mini" : "Qwen/Qwen3-30B-A3B-Instruct-2507");
export const AGENT_MODEL =
  process.env.AGENT_MODEL || (PROVIDER === "openai" ? "gpt-4.1" : "nvidia/Nemotron-3-Ultra-550b-a55b");
export const PROVIDER_LABEL = PROVIDER === "nebius" ? "Nebius Token Factory" : PROVIDER === "openai" ? "OpenAI" : "offline";

export function client(baseURL?: string, apiKey?: string) {
  return new OpenAI({
    baseURL:
      baseURL || process.env.LLM_BASE_URL || (PROVIDER === "openai" ? "https://api.openai.com/v1/" : "https://api.tokenfactory.nebius.com/v1/"),
    apiKey: apiKey || process.env.NEBIUS_API_KEY || process.env.OPENAI_API_KEY || "missing-key",
  });
}

export type Msg = { role: "user" | "assistant"; content: string };

/** Newer Claude models reject `temperature`; every other model gets it. */
export function temp(model: string, t: number): { temperature?: number } {
  return /claude/i.test(model) ? {} : { temperature: t };
}

/** Language of the buyer's last message: German only if it clearly looks German, else English. */
export function buyerLanguage(history: Msg[]): "German" | "English" {
  const last = [...history].reverse().find((m) => m.role === "user")?.content.toLowerCase() || "";
  const words = last.split(/[^a-zäöüß]+/);
  const de = ["wir", "brauchen", "und", "für", "eine", "einen", "pumpe", "pumpen", "bitte", "grad", "stück", "lieferung", "nach", "ist", "mit", "die", "der", "das", "ich", "haben", "können", "kann", "nicht", "auch"];
  const hits = words.filter((w) => de.includes(w)).length + (/[äöüß]/.test(last) ? 1 : 0);
  return hits >= 2 ? "German" : "English";
}
export type CallStat = { model: string; ms: number; tokensIn: number; tokensOut: number };

function stripThink(s: string) {
  return s.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/^[\s\S]*?<\/think>/, "").trim();
}

function parseJson(s: string): any {
  const clean = stripThink(s).replace(/```json|```/g, "");
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start === -1 || end === -1) return {};
  try {
    return JSON.parse(clean.slice(start, end + 1));
  } catch {
    return {};
  }
}

const EXTRACT_PROMPT = `You extract a B2B buyer's pump requirements from a sales chat.
Return ONLY a JSON object with exactly these keys:
pressureBar (number|null), flowM3h (number|null), tempC (number|null), quantity (number|null),
foodGrade (boolean|null), atex (boolean|null), fluid (string|null), industry (string|null),
country (string|null), deadline (string|null), company (string|null), contact (string|null).
Rules:
- Return the requirements of the order the buyer CURRENTLY wants. Start from PREVIOUS and apply what the buyer says; later statements override earlier ones.
- If the buyer asks about a different application as a side question and then drops it ("forget it", "never mind", "just quote the first one"), return the values of the original order again, and set fluid back to what it was (or null).
- Convert units: psi→bar (×0.0689), l/min→m³/h (÷16.67), l/s→m³/h (×3.6), °F→°C.
- foodGrade=true for food, beverage, dairy, chocolate, brewery, pharma hygienic use.
- atex=true only if explosive atmosphere / ATEX / Ex zone is mentioned.
- Use null when unknown. Never guess numbers the buyer did not give.`;

export async function extractRequirements(
  history: Msg[],
  previous: Requirements,
  model = EXTRACT_MODEL,
  c = client()
): Promise<{ req: Requirements; stat: CallStat }> {
  const t0 = Date.now();
  const transcript = history.map((m) => `${m.role === "user" ? "BUYER" : "SALES"}: ${m.content}`).join("\n");
  const res = await c.chat.completions.create({
    model,
    ...temp(model, 0),
    max_tokens: 2500,
    messages: [
      { role: "system", content: EXTRACT_PROMPT },
      { role: "user", content: `PREVIOUS: ${JSON.stringify(previous)}\n\nCHAT:\n${transcript}\n\nJSON:` },
    ],
  });
  const parsed = parseJson(res.choices[0]?.message?.content || "");
  const req: Requirements = { ...EMPTY_REQ, ...previous };
  // The model sees PREVIOUS and the whole chat, so its answer is the full current state:
  // a key it returns (even null) replaces the old value; a key it leaves out keeps the old one.
  for (const k of Object.keys(EMPTY_REQ) as (keyof Requirements)[]) {
    if (k in parsed) (req as any)[k] = parsed[k] === "" ? null : parsed[k];
  }
  for (const k of ["pressureBar", "flowM3h", "tempC", "quantity"] as const) {
    if (req[k] != null) {
      const n = Number(req[k]);
      (req as any)[k] = Number.isFinite(n) ? n : null;
    }
  }
  return {
    req,
    stat: { model, ms: Date.now() - t0, tokensIn: res.usage?.prompt_tokens || 0, tokensOut: res.usage?.completion_tokens || 0 },
  };
}

function agentPrompt(card: QuoteCard, lang: string) {
  const facts = {
    requirements: card.req,
    recommended: card.best
      ? { name: card.best.product.name, checks: card.best.checks, material: card.best.product.material, leadTimeWeeks: card.best.product.leadTimeWeeks, listPriceEur: card.best.product.priceEur, source: card.best.product.datasheet }
      : null,
    alternatives: card.alternatives.map((a) => ({ name: a.product.name, listPriceEur: a.product.priceEur })),
    stillMissing: card.missing,
    engineerReview: card.engineerReview,
    engineerReason: card.engineerReason,
    status: card.status,
  };
  return `You are QuoteRep, the AI sales engineer on the website of ${COMPANY.name} (${COMPANY.tagline}).
You talk to industrial buyers and turn their request into a complete quote request for the sales team.

FACTS (computed from the official datasheets — the ONLY product facts you may use):
${JSON.stringify(facts, null, 2)}

RULES:
- Reply in ${lang} only. Max 80 words. Friendly, precise, like a good sales engineer.
- Never invent specs, products, certifications or prices. Only use FACTS.
- If technical values are missing, ask for at most TWO of them (start with the ones in stillMissing).
- If "recommended" exists: name it, mention the key spec checks briefly, and cite the source (e.g. "Datasheet KP-400-INOX, p.2").
- If engineerReview is true: say clearly that this is outside the catalogue range and that a Kraus engineer will review it. Do NOT suggest a product.
- If status is "ready": say the quote request is complete and the sales team will confirm price and delivery date. List price may be mentioned as "list price", final price comes from sales.
- In your very first reply, say once that you are an AI assistant.
- Plain text only, no markdown tables.`;
}

export async function agentReply(
  history: Msg[],
  card: QuoteCard,
  model = AGENT_MODEL,
  c = client()
): Promise<{ reply: string; stat: CallStat }> {
  const t0 = Date.now();
  const res = await c.chat.completions.create({
    model,
    ...temp(model, 0.3),
    max_tokens: 1500,
    messages: [{ role: "system", content: agentPrompt(card, buyerLanguage(history)) }, ...history],
  });
  return {
    reply: stripThink(res.choices[0]?.message?.content || "") || "Sorry, could you repeat that?",
    stat: { model, ms: Date.now() - t0, tokensIn: res.usage?.prompt_tokens || 0, tokensOut: res.usage?.completion_tokens || 0 },
  };
}

export async function draftEmail(card: QuoteCard, history: Msg[], model = AGENT_MODEL, c = client()) {
  const res = await c.chat.completions.create({
    model,
    ...temp(model, 0.3),
    max_tokens: 1500,
    messages: [
      {
        role: "system",
        content: `Write a short, professional quote email from the ${COMPANY.name} sales team to the buyer, written in ${buyerLanguage(history)} only.
Use ONLY these facts: ${JSON.stringify({ req: card.req, product: card.best?.product, checks: card.best?.checks, estValueEur: card.estValueEur })}.
Keep it SHORT: at most 70 words after the subject line. Use exactly this shape, plain text, no extra sentences:
Subject: Quote: <quantity> × <product>

Dear customer,

<one sentence: we recommend <product> for your <application>.>
- Specs: <pressure, flow, temperature, certification, each with the pump's max>
- Price: €<unit> per unit, €<total> total (subject to final confirmation)
- Delivery: about <weeks> weeks to <country>

<one sentence: next step, e.g. reply to confirm and we send the binding offer.>

Best regards,
Kraus Pumpentechnik Sales`,
      },
      ...history,
    ],
  });
  return stripThink(res.choices[0]?.message?.content || "");
}
