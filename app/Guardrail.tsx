"use client";

import { useEffect, useState } from "react";
import s from "./landing.module.css";

/* The guardrail, shown as a live feed: every pick Nemotron makes is checked in code. */
const EVENTS = [
  { req: "40 bar · 20 m³/h · 60 °C · food", pick: "KP-100 Standard", why: "Max 10 bar. Needs 40.", status: "Blocked" },
  { req: "40 bar · 20 m³/h · 60 °C · food", pick: "KP-400 Inox", why: "Every spec passes the datasheet.", status: "Sent to sales" },
  { req: "40 bar · 20 m³/h · 120 °C · chocolate", pick: "No catalogue match", why: "Outside every datasheet range.", status: "To an engineer" },
  { req: "20 bar · 40 m³/h · ATEX zone 1", pick: "CH-50 Chemical", why: "ATEX certified, all specs pass.", status: "Sent to sales" },
];

export default function Guardrail() {
  const [n, setN] = useState(1);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(EVENTS.length);
      return;
    }
    const id = setInterval(() => setN((x) => (x >= EVENTS.length + 2 ? 1 : x + 1)), 1400);
    return () => clearInterval(id);
  }, []);

  return (
    <div className={s.guard}>
      <div className={s.guardRules}>
        <p className={s.mono}>Rules checked in code</p>
        <ul>
          <li>Pressure ≤ pump maximum</li>
          <li>Flow ≤ pump maximum</li>
          <li>Temperature ≤ pump maximum</li>
          <li>Food contact and ATEX certificates match</li>
          <li>No match → a human engineer</li>
        </ul>
      </div>
      <div className={s.guardFeed} aria-live="polite">
        {EVENTS.map((e, i) => (
          <div key={i} className={`${s.event} ${i < n ? s.on : ""}`}>
            <div>
              <div className={s.eventReq}>{e.req}</div>
              <div className={s.eventPick}>{e.pick}</div>
              <div className={s.eventWhy}>{e.why}</div>
            </div>
            <span className={e.status === "Blocked" ? s.stBlocked : e.status === "To an engineer" ? s.stEng : s.stOk}>{e.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
