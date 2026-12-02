"use client";

import { useEffect, useState } from "react";
import s from "./landing.module.css";

/* A looping motion graphic: buyer message types in → agent steps → spec checks tick →
   order value counts up → "Ready for sales". Explains the product without words. */

const MESSAGE = "We need 6 stainless pumps for our food plant in Austria. 40 bar, 20 m³/h, fluid at 60 °C.";
const CHECKS = [
  ["Pressure", "40 bar", "max 45 bar"],
  ["Flow rate", "20 m³/h", "max 22 m³/h"],
  ["Temperature", "60 °C", "max 90 °C"],
  ["Food contact", "required", "EHEDG / FDA"],
];
const AGENT = ["Reading request", "search_catalog → 3 matches", "check KP-400 Inox → all pass", "recommend KP-400 Inox"];

export default function HeroDemo() {
  const [t, setT] = useState(0); // timeline tick, 100 ms
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) {
      setT(200);
      return;
    }
    const id = setInterval(() => setT((x) => (x >= 150 ? 0 : x + 1)), 100);
    return () => clearInterval(id);
  }, []);

  const typed = MESSAGE.slice(0, Math.min(MESSAGE.length, Math.max(0, t - 3) * 3));
  const agentStep = t < 35 ? -1 : Math.min(AGENT.length - 1, Math.floor((t - 35) / 7));
  const checksShown = t < 64 ? 0 : Math.min(CHECKS.length, Math.floor((t - 64) / 5) + 1);
  const valueProgress = t < 88 ? 0 : Math.min(1, (t - 88) / 14);
  const ready = t >= 104;
  const value = Math.round(42000 * easeOut(valueProgress));

  return (
    <div className={s.stage} aria-label="Animation: a buyer request becomes a checked quote request in seconds" role="img">
      <div className={s.stageBar}>
        <span className={s.dots}><i /><i /><i /></span>
        <span className={s.stageUrl}>kraus-pumpen.de · Talk to a sales engineer</span>
        <span className={s.clock}>{reduced ? "0:28" : `0:${String(Math.min(28, Math.floor(t / 4))).padStart(2, "0")}`}</span>
      </div>

      <div className={s.stageBody}>
        <div className={s.chatCol}>
          <div className={s.buyer}>
            {typed}
            {!reduced && typed.length < MESSAGE.length && <span className={s.caret} />}
          </div>
          <div className={s.agentLog}>
            {AGENT.map((a, i) => (
              <div key={a} className={`${s.agentLine} ${i <= agentStep ? s.on : ""}`}>
                <span className={s.agentDot} />
                <span>{a}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={`${s.quote} ${ready ? s.quoteReady : ""}`}>
          <div className={s.quoteHead}>
            <span>Quote request</span>
            <span className={ready ? s.badgeReady : s.badgeWait}>{ready ? "Ready for sales" : "Checking…"}</span>
          </div>
          <div className={`${s.quoteProduct} ${checksShown > 0 ? s.on : ""}`}>
            <b>KP-400 Inox</b>
            <span>6 units · Austria · datasheet p.1</span>
          </div>
          <div className={s.quoteChecks}>
            {CHECKS.map(([k, need, spec], i) => (
              <div key={k} className={`${s.qRow} ${i < checksShown ? s.on : ""}`}>
                <span>{k}</span>
                <span className={s.qNeed}>{need}</span>
                <span className={s.qSpec}>{spec}</span>
                <span className={s.qPass}>Pass</span>
              </div>
            ))}
          </div>
          <div className={s.quoteValue}>
            <span>Order value</span>
            <b>€{value.toLocaleString("en-GB")}</b>
          </div>
        </div>
      </div>
    </div>
  );
}

function easeOut(x: number) {
  return 1 - Math.pow(1 - x, 3);
}
