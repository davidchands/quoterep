import { NextResponse } from "next/server";
import { buildCard, EMPTY_REQ, Requirements } from "@/lib/engine";
import { agentReply, CallStat, extractRequirements, Msg, PROVIDER, PROVIDER_LABEL } from "@/lib/llm";
import { offlineTrace, runAgent, TraceStep } from "@/lib/agent";
import { mockExtract, mockReply } from "@/lib/mock";

export const maxDuration = 60;

export async function POST(req: Request) {
  const body = await req.json();
  const history: Msg[] = body.history || [];
  const previous: Requirements = body.requirements || EMPTY_REQ;
  const lastUser = [...history].reverse().find((m) => m.role === "user")?.content || "";
  const first = history.filter((m) => m.role === "assistant").length === 0;
  const useMock = PROVIDER === "none" || body.mock === true;

  if (useMock) return offline();

  const stats: CallStat[] = [];
  let reqNow: Requirements = previous;
  try {
    // 1) Qwen reads the buyer's message into structured requirements
    const ex = await extractRequirements(history, previous);
    stats.push(ex.stat);
    reqNow = ex.req;
  } catch (e: any) {
    console.error("Extraction failed:", e?.message);
    return offline();
  }

  try {
    // 2) Nemotron agent: plans, calls catalogue tools, recommends / asks / escalates
    const a = await runAgent(history, reqNow, first);
    return NextResponse.json({ reply: a.reply, card: a.card, trace: a.trace, stats: [...stats, ...a.stats], mode: "live", provider: PROVIDER_LABEL });
  } catch (e: any) {
    // 3) Fallback: deterministic card + single Nemotron reply (no tool loop)
    console.error("Agent loop failed, using simple mode:", e?.message);
    try {
      const card = buildCard(reqNow);
      const ag = await agentReply(history, card);
      return NextResponse.json({ reply: ag.reply, card, trace: offlineTrace(card), stats: [...stats, ag.stat], mode: "live", provider: PROVIDER_LABEL });
    } catch {
      return offline();
    }
  }

  function offline() {
    const card = buildCard(mockExtract(lastUser, previous));
    const trace: TraceStep[] = offlineTrace(card);
    return NextResponse.json({ reply: mockReply(card, first), card, trace, stats: [], mode: "offline" });
  }
}
