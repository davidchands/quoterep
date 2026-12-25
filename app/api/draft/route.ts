import { NextResponse } from "next/server";
import { QuoteCard } from "@/lib/engine";
import { draftEmail, Msg, PROVIDER } from "@/lib/llm";
import { isHistory, readBody } from "@/lib/request";

export const maxDuration = 60;

function fallback(card: QuoteCard) {
  const p = card.best?.product;
  if (!p) return "Subject: Your pump request\n\nThank you for your request. A Kraus application engineer is reviewing it and will contact you shortly.\n\nBest regards,\nKraus Pumpentechnik Sales";
  const q = card.req.quantity || 1;
  const specs = (card.best?.checks || []).map((c) => `${c.label} ${c.need} (${c.spec})`).join(", ");
  return `Subject: Quote: ${q} × ${p.name}

Dear customer,

We recommend the ${p.name} for your application.
- Specs: ${specs}
- Price: €${p.priceEur.toLocaleString("en-GB")} per unit, €${(p.priceEur * q).toLocaleString("en-GB")} total (subject to final confirmation)
- Delivery: about ${p.leadTimeWeeks} weeks${card.req.country ? ` to ${card.req.country}` : ""}

Reply to confirm and we will send the binding offer.

Best regards,
Kraus Pumpentechnik Sales`;
}

export async function POST(req: Request) {
  const body = await readBody(req);
  if (!body?.card?.req || !isHistory(body.history))
    return NextResponse.json({ error: "Send JSON with the quote card and the chat history." }, { status: 400 });
  const card: QuoteCard = body.card;
  const history: Msg[] = body.history;
  if (PROVIDER === "none") return NextResponse.json({ email: fallback(card) });
  try {
    const email = await draftEmail(card, history);
    return NextResponse.json({ email: email || fallback(card) });
  } catch {
    return NextResponse.json({ email: fallback(card) });
  }
}
