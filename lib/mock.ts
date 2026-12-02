// Offline fallback (no API key / API down): regex extraction + template replies.
// Lets you test the UI locally and keeps the stage demo alive if the network dies.
import { QuoteCard, Requirements } from "./engine";

export function mockExtract(text: string, prev: Requirements): Requirements {
  const r = { ...prev };
  const t = text.toLowerCase();
  const num = (re: RegExp) => {
    const m = t.match(re);
    return m ? parseFloat(m[1].replace(",", ".")) : null;
  };
  r.pressureBar = num(/(\d+[.,]?\d*)\s*bar/) ?? r.pressureBar;
  r.flowM3h = num(/(\d+[.,]?\d*)\s*(?:m³\/h|m3\/h|m³|m3)/) ?? r.flowM3h;
  r.tempC = num(/(\d+[.,]?\d*)\s*(?:°c|°|grad|c\b)/) ?? r.tempC;
  r.quantity = num(/(\d+)\s*(?:units|unit|pumps|stück|stk|pcs|pumpen)/) ?? r.quantity;
  if (/food|lebensmittel|chocolate|schokolade|dairy|molkerei|brewery|brauerei|beverage|getränke/.test(t)) r.foodGrade = true;
  if (/atex|\bex\b|explosion/.test(t)) r.atex = true;
  if (/chocolate|schokolade/.test(t)) r.fluid = "chocolate";
  const countries = ["austria", "österreich", "germany", "deutschland", "switzerland", "schweiz", "poland", "polen", "france", "italy"];
  const c = countries.find((x) => t.includes(x));
  if (c) r.country = c[0].toUpperCase() + c.slice(1);
  const dl = t.match(/by (january|february|march|april|may|june|july|august|september|october|november|december)/) || t.match(/bis (januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)/);
  if (dl) r.deadline = dl[1][0].toUpperCase() + dl[1].slice(1);
  if (/food plant|lebensmittel/.test(t)) r.industry = "Food production";
  return r;
}

export function mockReply(card: QuoteCard, first: boolean): string {
  const hi = first ? "Hi, I'm Kraus's AI sales assistant. " : "";
  if (card.engineerReview)
    return `${hi}That's outside the range of our catalogue (${card.engineerReason}) I won't guess here — I've flagged your request for a Kraus application engineer, who will get back to you.`;
  if (card.best && card.status === "ready") {
    const p = card.best.product;
    const checks = card.best.checks.map((c) => `${c.label} ${c.need} → ${c.spec} ✓`).join(", ");
    return `${hi}The ${p.name} fits: ${checks} (${p.datasheet}). Lead time about ${p.leadTimeWeeks} weeks. Your quote request is complete — our sales team will confirm the final price and delivery date.`;
  }
  if (card.best) {
    return `${hi}The ${card.best.product.name} looks like a match so far (${card.best.product.datasheet}). To complete your request: what ${card.missing.slice(0, 2).join(" and ")}?`;
  }
  return `${hi}Happy to help. To find the right pump: what ${card.missing.slice(0, 2).join(" and ")} do you need?`;
}
