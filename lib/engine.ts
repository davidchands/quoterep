import { CATALOG, Product } from "./catalog";

// What the buyer needs. Extracted from the conversation by the extraction model.
export type Requirements = {
  pressureBar: number | null;
  flowM3h: number | null;
  tempC: number | null;
  quantity: number | null;
  foodGrade: boolean | null;
  atex: boolean | null;
  fluid: string | null;
  industry: string | null;
  country: string | null;
  deadline: string | null;
  company: string | null;
  contact: string | null;
};

export const EMPTY_REQ: Requirements = {
  pressureBar: null, flowM3h: null, tempC: null, quantity: null,
  foodGrade: null, atex: null, fluid: null, industry: null,
  country: null, deadline: null, company: null, contact: null,
};

export type Check = { label: string; need: string; spec: string; ok: boolean };

export type Match = { product: Product; checks: Check[]; spare: number };

// Deterministic spec check: the numbers are compared in code, never guessed by the model.
export function checkProduct(p: Product, r: Requirements): Check[] {
  const checks: Check[] = [];
  if (r.pressureBar != null)
    checks.push({ label: "Pressure", need: `${r.pressureBar} bar`, spec: `max ${p.maxPressureBar} bar`, ok: p.maxPressureBar >= r.pressureBar });
  if (r.flowM3h != null)
    checks.push({ label: "Flow", need: `${r.flowM3h} m³/h`, spec: `max ${p.maxFlowM3h} m³/h`, ok: p.maxFlowM3h >= r.flowM3h });
  if (r.tempC != null)
    checks.push({ label: "Temperature", need: `${r.tempC} °C`, spec: `max ${p.maxTempC} °C`, ok: p.maxTempC >= r.tempC });
  if (r.foodGrade)
    checks.push({ label: "Food contact", need: "required", spec: p.foodGrade ? "EHEDG/FDA certified" : "not certified", ok: p.foodGrade });
  if (r.atex)
    checks.push({ label: "ATEX", need: "required", spec: p.atex ? "ATEX certified" : "not certified", ok: p.atex });
  return checks;
}

export function findMatches(r: Requirements, limit = 3): Match[] {
  return CATALOG.map((product) => {
    const checks = checkProduct(product, r);
    // "spare" = how oversized the pump is; smaller spare + lower price = better fit
    const spare =
      (r.pressureBar ? product.maxPressureBar / r.pressureBar : 1) +
      (r.flowM3h ? product.maxFlowM3h / r.flowM3h : 1) +
      product.priceEur / 10000;
    return { product, checks, spare };
  })
    .filter((m) => m.checks.every((c) => c.ok))
    .sort((a, b) => a.spare - b.spare)
    .slice(0, limit);
}

// Technical fields we need before a quote request is complete.
export function missingFields(r: Requirements): string[] {
  const m: string[] = [];
  if (r.pressureBar == null) m.push("pressure (bar)");
  if (r.flowM3h == null) m.push("flow rate (m³/h)");
  if (r.tempC == null) m.push("fluid temperature (°C)");
  if (r.quantity == null) m.push("quantity");
  if (r.country == null) m.push("delivery country");
  return m;
}

export type QuoteCard = {
  req: Requirements;
  best: Match | null;
  alternatives: Match[];
  missing: string[];
  engineerReview: boolean;
  engineerReason: string | null;
  estValueEur: number | null;
  status: "collecting" | "ready" | "engineer";
  leadScore: number;
};

export function buildCard(r: Requirements, chosenId?: string): QuoteCard {
  const missing = missingFields(r);
  const techKnown = r.pressureBar != null && r.flowM3h != null && r.tempC != null;
  let matches = techKnown ? findMatches(r) : [];
  if (chosenId) {
    // The agent's pick goes first (it has already passed every check).
    const chosen = CATALOG.find((p) => p.id === chosenId);
    if (chosen) {
      const pick = { product: chosen, checks: checkProduct(chosen, r), spare: 0 };
      matches = [pick, ...matches.filter((m) => m.product.id !== chosenId)].slice(0, 3);
    }
  }
  const engineerReview = techKnown && matches.length === 0;
  const best = matches[0] ?? null;
  const estValueEur = best && r.quantity ? best.product.priceEur * r.quantity : null;

  let leadScore = 10;
  leadScore += Math.min(40, (11 - missing.length * 2) * 4);
  if (best) leadScore += 20;
  if (estValueEur) leadScore += Math.min(30, Math.round(estValueEur / 2000));
  leadScore = Math.max(0, Math.min(100, leadScore));

  return {
    req: r,
    best,
    alternatives: matches.slice(1),
    missing,
    engineerReview,
    engineerReason: engineerReview
      ? `No catalogue product covers ${r.pressureBar} bar / ${r.flowM3h} m³/h / ${r.tempC} °C${r.foodGrade ? " with food certification" : ""}.`
      : null,
    estValueEur,
    status: engineerReview ? "engineer" : missing.length === 0 && best ? "ready" : "collecting",
    leadScore,
  };
}
