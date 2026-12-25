"use client";

import { useEffect, useRef, useState } from "react";
import type { QuoteCard, Requirements } from "@/lib/engine";
import { EMPTY_REQ } from "@/lib/engine";

type Stat = { model: string; ms: number; tokensIn: number; tokensOut: number };
type Msg = { role: "user" | "assistant"; content: string; stats?: Stat[] };
type Step = { tool: string; input: string; output: string; ok: boolean };

const DEMO_MESSAGES = [
  "Hi, we need pumps for our food plant in Austria, around 40 bar.",
  "About 20 m³/h, fluid at 60°C. We need 6 units by March.",
  "Can it also pump chocolate at 120°C?",
];

const eur = (n: number) => "€" + Math.round(n).toLocaleString("en-GB");
const shortModel = (m: string) => (m.toLowerCase().includes("nemotron") ? "Nemotron" : m.toLowerCase().includes("qwen") ? "Qwen" : m.split("/").pop());

export default function Demo() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [req, setReq] = useState<Requirements>(EMPTY_REQ);
  const [card, setCard] = useState<QuoteCard | null>(null);
  const [mode, setMode] = useState<string>("—");
  const [provider, setProvider] = useState<string>("");
  const [email, setEmail] = useState<string | null>(null);
  const [drafting, setDrafting] = useState(false);
  const [trace, setTrace] = useState<Step[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  // Refs mirror state so the guided demo can send several messages in a row.
  const messagesRef = useRef<Msg[]>([]);
  const reqRef = useRef<Requirements>(EMPTY_REQ);
  const cardRef = useRef<QuoteCard | null>(null);
  const busyRef = useRef(false);
  // Goes up on every reset, so replies to an earlier conversation can be ignored.
  const runId = useRef(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    if (!text.trim() || busyRef.current) return;
    busyRef.current = true;
    const id = runId.current;
    const history: Msg[] = [...messagesRef.current, { role: "user", content: text.trim() }];
    messagesRef.current = history;
    setMessages(history);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: history.map(({ role, content }) => ({ role, content })),
          requirements: reqRef.current,
        }),
      });
      const data = await res.json();
      if (runId.current !== id) return;
      const next = [...history, { role: "assistant" as const, content: data.reply, stats: data.stats }];
      messagesRef.current = next;
      reqRef.current = data.card.req;
      cardRef.current = data.card;
      setMessages(next);
      setCard(data.card);
      setReq(data.card.req);
      setMode(data.mode);
      setTrace(data.trace || []);
      setProvider(data.provider || "");
    } catch {
      if (runId.current !== id) return;
      const next = [...history, { role: "assistant" as const, content: "The connection dropped. Send your message again." }];
      messagesRef.current = next;
      setMessages(next);
    } finally {
      if (runId.current === id) {
        busyRef.current = false;
        setLoading(false);
      }
    }
  }

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  /** Guided demo: types and sends the three buyer messages, one after another. */
  async function playDemo() {
    reset();
    const id = ++runId.current;
    setPlaying(true);
    await wait(400);
    for (const [n, text] of DEMO_MESSAGES.entries()) {
      if (n === 2 && runId.current === id && cardRef.current?.status === "ready") {
        // Show what lands in the sales team's CRM before the last question.
        await sendToSales();
        await wait(5500);
        if (runId.current !== id) return;
        setEmail(null);
        await wait(600);
      }
      for (let i = 1; i <= text.length; i++) {
        if (runId.current !== id) return;
        setInput(text.slice(0, i));
        await wait(16);
      }
      await wait(250);
      if (runId.current !== id) return;
      await send(text);
      await wait(1800);
    }
    if (runId.current === id) setPlaying(false);
  }

  async function sendToSales() {
    const card = cardRef.current;
    if (!card) return;
    const id = runId.current;
    setDrafting(true);
    setEmail("");
    let text = "The quote could not be drafted. Close this window and try again.";
    try {
      const res = await fetch("/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ card, history: messagesRef.current.map(({ role, content }) => ({ role, content })) }),
      });
      if (res.ok) text = (await res.json()).email;
    } catch {
      // Network or parsing error: show the message above.
    }
    if (runId.current !== id) return;
    setEmail(text);
    setDrafting(false);
  }

  function reset() {
    runId.current++;
    setPlaying(false);
    busyRef.current = false;
    setLoading(false);
    setDrafting(false);
    setInput("");
    messagesRef.current = [];
    reqRef.current = EMPTY_REQ;
    cardRef.current = null;
    setMessages([]);
    setReq(EMPTY_REQ);
    setCard(null);
    setEmail(null);
    setMode("—");
    setTrace([]);
  }

  const sentDemo = messages.filter((m) => m.role === "user" && DEMO_MESSAGES.includes(m.content)).length;
  const nextPrompt = messages.length === 0 ? -1 : sentDemo;
  const r = card?.req ?? req;
  const fields: [string, string | null][] = [
    ["Industry", r.industry ?? (r.foodGrade ? "Food / hygienic" : null)],
    ["Delivery country", r.country],
    ["Pressure", r.pressureBar != null ? `${r.pressureBar} bar` : null],
    ["Flow rate", r.flowM3h != null ? `${r.flowM3h} m³/h` : null],
    ["Temperature", r.tempC != null ? `${r.tempC} °C` : null],
    ["Quantity", r.quantity != null ? `${r.quantity} units` : null],
    ["Fluid", r.fluid],
    ["Needed by", r.deadline],
  ];

  return (
    <>
      <div className="topbar">
        <div className="brand">
          <a href="/" className="brandLink">
            <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true"><circle cx="12.5" cy="12.5" r="9" fill="none" stroke="currentColor" strokeWidth="3.4" /><rect x="18.5" y="19.5" width="8" height="3.6" transform="rotate(45 22.5 21.3)" fill="#FF6B1A" /></svg>
            QuoteRep
          </a>
          <span className="crumb">Live demo with Kraus Pumpentechnik, a fictional supplier</span>
        </div>
        <div className="topright">
          <span className={`pill ${mode === "live" ? "live" : mode === "offline" ? "off" : ""}`}>
            {mode === "live" ? `● Live · ${provider}` : mode === "offline" ? "● Offline fallback" : "Ready"}
          </span>
          <a className="btn ghostLink" href="/">About QuoteRep</a>
          <button className="btn" onClick={reset}>Reset demo</button>
        </div>
      </div>

      <div className="main">
        {/* LEFT: the customer's website with QuoteRep embedded */}
        <div className="pane">
        <div className="paneLabel">What the buyer sees on the supplier’s website</div>
        <div className="site">
          <div className="siteNav">
            <b>KRAUS</b><em>Pumpentechnik</em>
            <span>Products&nbsp;&nbsp;&nbsp;Industries&nbsp;&nbsp;&nbsp;Service&nbsp;&nbsp;&nbsp;Contact</span>
          </div>
          <div className="siteHero">
            <h2>Industrial pumps for food, chemical and process plants</h2>
            <p>Made in Regensburg since 1978. 30 pump series, delivered across Europe.</p>
          </div>
          <div className="chat">
            <div className="chatHead">
              <span className="avatar">K</span>
              <span className="who"><span className="t">Kraus sales engineer</span><span className="s">AI assistant · answers from Kraus datasheets</span></span>
            </div>
            <div className="msgs">
              {messages.length === 0 && (
                <>
                  <div className="bubble assistant">
                    Hi! I&apos;m Kraus&apos;s AI sales assistant. Tell me what you need to pump, and I&apos;ll find the right pump and prepare your quote request.
                  </div>
                  <div className="startCard">
                    <p className="startTitle">See QuoteRep work in 30 seconds</p>
                    <p className="startText">You play a buyer at a food plant who needs pumps. Watch the quote request for Kraus&apos;s sales team fill in on the right.</p>
                    <div className="startActions">
                      <button className="playBtn" onClick={playDemo}>▶ Play the demo</button>
                      <span className="startOr">or type your own request below</span>
                    </div>
                  </div>
                </>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`bubble ${m.role}`}>
                  {m.content}
                  {m.stats && m.stats.length > 0 && (
                    <div className="meta">
                      {Object.entries(m.stats.reduce((acc: Record<string, number>, s) => { const k = shortModel(s.model) || "model"; acc[k] = (acc[k] || 0) + s.ms; return acc; }, {})).map(([k, ms]) => `${k} ${(ms / 1000).toFixed(1)}s`).join("   ")}
                    </div>
                  )}
                </div>
              ))}
              {loading && <div className="typing">Checking the Kraus datasheets…</div>}
              <div ref={endRef} />
            </div>
            <div className="inputRow">
              <input
                value={input}
                placeholder="Describe what you need…"
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !playing && send(input)}
                disabled={playing}
              />
              <button className="send" onClick={() => send(input)} disabled={loading || playing}>Send</button>
            </div>
            <div className="chips">
              <span className="chipsLabel">{playing ? "Playing the demo…" : "Or click a message"}</span>
              {DEMO_MESSAGES.map((d, i) => (
                <button key={i} className={`chip ${!playing && i === nextPrompt ? "next" : ""}`} onClick={() => send(d)} disabled={loading || playing}>
                  {i + 1}. {d.length > 38 ? d.slice(0, 38) + "…" : d}
                </button>
              ))}
            </div>
          </div>
        </div>

        </div>

        {/* RIGHT: live quote request for the sales team */}
        <div className="pane">
        <div className="paneLabel">What Kraus sales receives, filling in live</div>
        <div className="card">
          <div className="cardHead">
            <h3>New quote request</h3>
            <span className={`status ${card?.status ?? "collecting"}`}>
              {card?.status === "ready" ? "Ready for sales" : card?.status === "engineer" ? "Engineer review" : "Collecting…"}
            </span>
          </div>

          <div className="grid">
            {fields.map(([k, v]) => (
              <div key={k} className={`field ${v ? "filled" : "empty"}`}>
                <div className="k">{k}</div>
                <div className="v">{v ?? "—"}</div>
              </div>
            ))}
          </div>

          {card?.engineerReview && (
            <div className="warnBox">
              <b>⚠ Engineer review needed.</b> {card.engineerReason} QuoteRep did not guess a product.
            </div>
          )}

          {card?.best && !card.engineerReview && (
            <div className="section">
              <h4>Recommended product, checked against the datasheet</h4>
              <div className="product">
                <div className="name">{card.best.product.name}</div>
                <div className="src">{card.best.product.material} · lead time ~{card.best.product.leadTimeWeeks} weeks · Source: {card.best.product.datasheet}</div>
                <div style={{ marginTop: 8 }}>
                  {card.best.checks.map((c) => (
                    <div className="check" key={c.label}>
                      <span>{c.label}: {c.need}</span>
                      <span className={c.ok ? "ok" : "no"}>{c.spec} {c.ok ? "✓" : "✗"}</span>
                    </div>
                  ))}
                </div>
              </div>
              {card.alternatives.length > 0 && (
                <div className="alts" style={{ marginTop: 6 }}>
                  Alternatives: {card.alternatives.map((a) => a.product.name).join(", ")}
                </div>
              )}
            </div>
          )}

          {card && card.missing.length > 0 && !card.engineerReview && (
            <div className="missing">Still needed: {card.missing.join(", ")}</div>
          )}

          {card?.estValueEur && !card.engineerReview ? (
            <div className="value">
              <div className="k">Estimated order value (list price)</div>
              <div className="v">{eur(card.estValueEur)}</div>
            </div>
          ) : null}

          {card && (
            <div className="section">
              <h4>Lead score · {card.leadScore}/100</h4>
              <div className="bar"><div style={{ width: `${card.leadScore}%` }} /></div>
            </div>
          )}

          {!card && (
            <div className="empty-state">
              <b>This is what Kraus&apos;s sales team receives.</b><br />
              Start the demo on the left. Each line fills in as the buyer answers, and every product fact is checked in code against the Kraus datasheets.
            </div>
          )}

          {trace.length > 0 && (
            <div className="section">
              <h4>What the agent did this turn</h4>
              <ol className="trace">
                {trace.map((t, i) => (
                  <li key={i} className={t.tool === "guardrail" ? "blocked" : t.ok ? "pass" : "fail"}>
                    <span className="tool">{t.tool}</span>
                    <span className="tin">{t.input}</span>
                    <span className="tout">{t.output}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {card && (card.best || card.engineerReview) && (
            <button className="btn primary" onClick={sendToSales}>
              View in Kraus CRM
            </button>
          )}
        </div>
        </div>
      </div>

      {email !== null && (
        <div className="modalBg" onClick={() => setEmail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Delivered to Kraus CRM: new quote request</h3>
            {card && (
              <div className="summary">
                <div className="field filled"><div className="k">Product</div><div className="v">{card.best?.product.name ?? "Engineer review"}</div></div>
                <div className="field filled"><div className="k">Value</div><div className="v">{card.estValueEur ? eur(card.estValueEur) : "—"}</div></div>
                <div className="field filled"><div className="k">Lead score</div><div className="v">{card.leadScore}/100</div></div>
              </div>
            )}
            <h4 style={{ color: "var(--muted)" }}>Draft reply for the salesperson to review</h4>
            <pre>{drafting ? "Drafting the quote…" : email}</pre>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button className="btn" onClick={() => setEmail(null)}>Close</button>
              <button className="btn primary" onClick={() => setEmail(null)}>Approve & send</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
