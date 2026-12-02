import { NextResponse } from "next/server";
import { QuoteCard } from "@/lib/engine";
import { draftEmail, Msg, PROVIDER } from "@/lib/llm";

export const maxDuration = 60;

function fallback(card: QuoteCard) {
  const p = card.best?.product;
  if (!p) return "Subject: Your pump request\n\nThank you for your request. A Kraus application engineer is reviewing it and will contact you shortly.\n\nBest regards,\nKraus Pumpentechnik Sales";
  const q = card.req.quantity || 1;
  return `Subject: Quote request – ${q} × ${p.name}

Dear customer,

thank you for your request. Based on your requirements we recommend the ${p.name}:
${(card.best?.checks || []).map((c) => `• ${c.label}: ${c.need} required → ${c.spec}`).join("\n")}

List price: €${p.priceEur.toLocaleString("en-GB")} per unit, total €${(p.priceEur * q).toLocaleString("en-GB")} (subject to final confirmation).
Lead time: approx. ${p.leadTimeWeeks} weeks${card.req.country ? `, delivery to ${card.req.country}` : ""}.

We will send the binding offer within 24 hours.

Best regards,
Kraus Pumpentechnik Sales`;
}

export async function POST(req: Request) {
  const { card, history } = (await req.json()) as { card: QuoteCard; history: Msg[] };
  if (PROVIDER === "none") return NextResponse.json({ email: fallback(card) });
  try {
    const email = await draftEmail(card, history);
    return NextResponse.json({ email: email || fallback(card) });
  } catch {
    return NextResponse.json({ email: fallback(card) });
  }
}
