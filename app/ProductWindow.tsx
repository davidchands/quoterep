"use client";

import { useEffect, useRef, useState } from "react";
import s from "./landing.module.css";

/* The hero: a high-fidelity QuoteRep window that plays one real request end to end.
   Buyer types → agent checks the datasheets → request fills in → sent to the CRM. */

const MESSAGE = "We need 6 stainless pumps for our food plant in Austria. 40 bar, 20 m³/h, fluid at 60 °C, by March.";
const FIELDS: [string, string][] = [
  ["Industry", "Food production"],
  ["Delivery", "Austria, by March"],
  ["Pressure", "40 bar"],
  ["Flow rate", "20 m³/h"],
  ["Temperature", "60 °C"],
  ["Quantity", "6 units"],
];
const CHECKS: [string, string, string][] = [
  ["Pressure", "40 bar", "45 bar max"],
  ["Flow rate", "20 m³/h", "22 m³/h max"],
  ["Temperature", "60 °C", "90 °C max"],
  ["Food contact", "Required", "EHEDG certified"],
];
const END = 210;

export default function ProductWindow() {
  const [t, setT] = useState(0);
  const tilt = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setT(150);
      return;
    }
    const id = setInterval(() => setT((x) => (x >= END ? 0 : x + 1)), 90);
    // Perspective that settles flat as the window scrolls into view
    const onScroll = () => {
      const el = tilt.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, 1 - (r.top - 80) / (window.innerHeight * 0.6)));
      el.style.setProperty("--tilt", `${(1 - p) * 14}deg`);
      el.style.setProperty("--lift", `${(1 - p) * 40}px`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearInterval(id);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const typed = MESSAGE.slice(0, Math.max(0, Math.min(MESSAGE.length, (t - 4) * 3)));
  const sentMsg = t >= 42;
  const checking = t >= 44 && t < 78;
  const fieldsShown = t < 46 ? 0 : Math.min(FIELDS.length, Math.floor((t - 46) / 3) + 1);
  const productOn = t >= 66;
  const checksOn = t < 70 ? 0 : Math.min(CHECKS.length, Math.floor((t - 70) / 4) + 1);
  const replyOn = t >= 88;
  const valueP = t < 90 ? 0 : Math.min(1, (t - 90) / 12);
  const value = Math.round(42000 * (1 - Math.pow(1 - valueP, 3)));
  const ready = t >= 102;
  const sent = t >= 122;

  return (
    <div className={s.windowStage}>
      <div className={s.glow} aria-hidden="true" />
      <div ref={tilt} className={s.tilt}>
        <div className={s.window} role="img" aria-label="QuoteRep turning a buyer's message into a checked quote request worth €42,000 and sending it to the CRM">
          <div className={s.titlebar}>
            <span className={s.lights}><i /><i /><i /></span>
            <span className={s.wTitle}>Kraus Pumpentechnik</span>
            <span className={s.wTime}>{sent ? "Sent in 28 s" : ready ? "Ready in 26 s" : ""}</span>
          </div>

          <div className={s.app}>
            {/* Left: the buyer conversation on the supplier's website */}
            <div className={s.convo}>
              <div className={s.convoHead}>
                <span className={s.avatar}>K</span>
                <div>
                  <b>Website chat</b>
                  <span>kraus-pumpen.de</span>
                </div>
              </div>
              <div className={s.thread}>
                <div className={`${s.msgBuyer} ${typed ? s.show : ""}`}>
                  {typed || " "}
                  {!sentMsg && typed && <span className={s.caret} />}
                </div>
                {checking && (
                  <div className={s.thinking}>
                    <span className={s.spinner} /> Checking 30 Kraus datasheets
                  </div>
                )}
                <div className={`${s.msgAgent} ${replyOn ? s.show : ""}`}>
                  The <b>KP-400 Inox</b> meets all four requirements: 45 bar, 22 m³/h, 90 °C and food-certified. I’ve prepared your quote request for the sales team.
                </div>
              </div>
              <div className={s.composer}>
                <span>{sentMsg ? "Reply to Kraus…" : "Describe what you need…"}</span>
                <i />
              </div>
            </div>

            {/* Right: the quote request the sales team receives */}
            <div className={s.request}>
              <div className={s.reqHead}>
                <div>
                  <span className={s.reqKicker}>Quote request 2047</span>
                  <b>Food plant, Austria</b>
                </div>
                <span className={ready ? s.chipReady : s.chipWait}>{ready ? "Ready for sales" : fieldsShown ? "Filling in" : "Waiting"}</span>
              </div>

              <dl className={s.fields}>
                {FIELDS.map(([k, v], i) => (
                  <div key={k} className={i < fieldsShown ? s.on : ""}>
                    <dt>{k}</dt>
                    <dd>{i < fieldsShown ? v : "—"}</dd>
                  </div>
                ))}
              </dl>

              <div className={`${s.product} ${productOn ? s.on : ""}`}>
                <div className={s.productHead}>
                  <div>
                    <b>KP-400 Inox</b>
                    <span>Stainless 316L, datasheet page 1</span>
                  </div>
                  <span className={s.price}>€7,000 <small>per unit</small></span>
                </div>
                <ul className={s.checks}>
                  {CHECKS.map(([k, need, spec], i) => (
                    <li key={k} className={i < checksOn ? s.on : ""}>
                      <span>{k}</span>
                      <span className={s.need}>{need}</span>
                      <span className={s.spec}>{spec}</span>
                      <span className={s.tick} aria-label="passes">
                        <svg viewBox="0 0 16 16" width="14" height="14"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={s.reqFoot}>
                <div>
                  <span>Order value</span>
                  <b>€{value.toLocaleString("en-GB")}</b>
                </div>
                <span className={`${s.sendBtn} ${sent ? s.sent : ready ? s.armed : ""}`}>
                  {sent ? "Sent to CRM" : "Send to CRM"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
