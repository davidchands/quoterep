import s from "./landing.module.css";

const checks = [
  { label: "Pressure", need: "40 bar", spec: "max 45 bar" },
  { label: "Flow rate", need: "20 m³/h", spec: "max 22 m³/h" },
  { label: "Temperature", need: "60 °C", spec: "max 90 °C" },
  { label: "Food contact", need: "required", spec: "EHEDG / FDA" },
];

export default function Landing() {
  return (
    <div className={s.page}>
      <header className={s.nav}>
        <a href="/" className={s.wordmark} aria-label="QuoteRep home">
          <span className={s.mark} aria-hidden="true" />
          QuoteRep
        </a>
        <nav className={s.links} aria-label="Sections">
          <a href="#how">How it works</a>
          <a href="#sales">For sales teams</a>
          <a href="#trust">Trust</a>
        </nav>
        <a href="/demo" className={s.navCta}>Try the live demo</a>
      </header>

      <main>
        {/* HERO */}
        <section className={s.hero}>
          <div className={s.heroText}>
            <h1 className={s.h1}>Every quote request, answered in 30 seconds.</h1>
            <p className={s.lede}>
              QuoteRep is an AI sales engineer for industrial suppliers. It finds the right product in your
              datasheets, checks every spec, and hands your sales team a complete quote request.
            </p>
            <div className={s.ctas}>
              <a href="/demo" className={s.primary}>Try the live demo</a>
              <a href="#how" className={s.secondary}>See how it works</a>
            </div>
            <p className={s.fine}>Runs on open models hosted in the EU, through Nebius Token Factory.</p>
          </div>

          <figure className={s.ticket} aria-label="Example: a buyer request turned into a checked quote request">
            <div className={s.ticketTop}>
              <span>Quote request 2047</span>
              <span className={s.ready}>Ready for sales</span>
            </div>
            <blockquote className={s.ask}>
              “We need 6 stainless pumps for our food plant in Austria. 40 bar, 20 m³/h, fluid at 60 °C.”
            </blockquote>
            <div className={s.pick}>
              <span className={s.pickLabel}>Recommended</span>
              <span className={s.pickName}>KP-400 Inox</span>
              <span className={s.pickSrc}>Checked against datasheet KP-400-INOX, page 1</span>
            </div>
            <table className={s.checks}>
              <thead>
                <tr><th scope="col">Spec</th><th scope="col">Buyer needs</th><th scope="col">Pump delivers</th><th scope="col"><span className={s.srOnly}>Result</span></th></tr>
              </thead>
              <tbody>
                {checks.map((c, i) => (
                  <tr key={c.label} style={{ animationDelay: `${0.5 + i * 0.35}s` }} className={s.checkRow}>
                    <td>{c.label}</td>
                    <td>{c.need}</td>
                    <td>{c.spec}</td>
                    <td className={s.pass}>Pass</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={s.ticketFoot}>
              <div>
                <span className={s.footLabel}>Order value</span>
                <span className={s.footValue}>€42,000</span>
              </div>
              <div>
                <span className={s.footLabel}>Answered in</span>
                <span className={s.footValue}>28 s</span>
              </div>
            </div>
          </figure>
        </section>

        {/* BEFORE / AFTER */}
        <section className={s.compare} aria-labelledby="compare-h">
          <h2 id="compare-h" className={s.h2}>The same request, two ways</h2>
          <div className={s.lanes}>
            <div className={s.lane}>
              <h3 className={s.laneTitle}>Today: 4 days, 5 emails</h3>
              <ol className={s.track}>
                <li><b>Day 1</b> A web form arrives: “Need a pump, please send offer.”</li>
                <li><b>Day 2</b> Inside sales emails back to ask for pressure and flow.</li>
                <li><b>Day 3</b> An engineer checks the datasheets between other work.</li>
                <li><b>Day 4</b> The quote goes out. The buyer has asked three other suppliers.</li>
              </ol>
            </div>
            <div className={`${s.lane} ${s.laneNew}`}>
              <h3 className={s.laneTitle}>With QuoteRep: 30 seconds, 0 emails</h3>
              <ol className={s.track}>
                <li><b>0:00</b> The buyer describes what they need on your website.</li>
                <li><b>0:10</b> QuoteRep asks for the one value that’s missing.</li>
                <li><b>0:30</b> A complete, checked request is in your sales inbox.</li>
              </ol>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className={s.how} aria-labelledby="how-h">
          <h2 id="how-h" className={s.h2}>Live on your website in an afternoon</h2>
          <ol className={s.steps}>
            <li>
              <span className={s.stepNo}>1</span>
              <h3>Upload your datasheets</h3>
              <p>QuoteRep reads your PDFs and price list and builds a product table. Your team checks it once.</p>
            </li>
            <li>
              <span className={s.stepNo}>2</span>
              <h3>Add one line to your site</h3>
              <p>A “Talk to a sales engineer” button appears on your product pages, in German and English.</p>
            </li>
            <li>
              <span className={s.stepNo}>3</span>
              <h3>Buyers ask in their own words</h3>
              <p>It asks for missing details, checks the specs and recommends the product that fits.</p>
            </li>
            <li>
              <span className={s.stepNo}>4</span>
              <h3>Your sales team approves</h3>
              <p>Each request arrives complete, with a draft quote. Nothing reaches a buyer’s inbox without a person.</p>
            </li>
          </ol>
        </section>

        {/* SALES INBOX */}
        <section id="sales" className={s.sales} aria-labelledby="sales-h">
          <div className={s.salesText}>
            <h2 id="sales-h" className={s.h2}>Stop chasing pressure ratings by email</h2>
            <p>
              Every request lands with the product, quantity, checked specs, delivery country and deadline. Requests
              are sorted by order value, so your team calls the €42,000 order first and the student project last.
            </p>
          </div>
          <div className={s.inbox} aria-label="Example sales inbox">
            {[
              { who: "Chemical plant, Poland", what: "4 × CH-50 Chemical", val: "€44,800", tag: "Ready" },
              { who: "Food plant, Austria", what: "6 × KP-400 Inox", val: "€42,000", tag: "Ready" },
              { who: "Chocolate maker, Belgium", what: "120 °C, outside catalogue", val: "Engineer", tag: "Review" },
              { who: "Brewery, Bavaria", what: "2 × HY-40 Hygienic", val: "€8,600", tag: "Ready" },
            ].map((r) => (
              <div key={r.who} className={s.inboxRow}>
                <div>
                  <div className={s.inboxWho}>{r.who}</div>
                  <div className={s.inboxWhat}>{r.what}</div>
                </div>
                <div className={s.inboxRight}>
                  <span className={s.inboxVal}>{r.val}</span>
                  <span className={r.tag === "Ready" ? s.tagReady : s.tagReview}>{r.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* TRUST */}
        <section id="trust" className={s.trust} aria-labelledby="trust-h">
          <h2 id="trust-h" className={s.h2}>It never guesses</h2>
          <dl className={s.promises}>
            <div><dt>Your datasheets only</dt><dd>Answers come from the documents you approved, with the source cited.</dd></div>
            <div><dt>Numbers checked by software</dt><dd>Pressure, flow and temperature are compared in code, never estimated by a model.</dd></div>
            <div><dt>Engineers for the edge cases</dt><dd>When nothing in your catalogue fits, the request goes to your engineers, not to a guess.</dd></div>
            <div><dt>Your data stays in the EU</dt><dd>Open models on European infrastructure. Your data is never used to train them.</dd></div>
          </dl>
        </section>

        {/* UNDER THE HOOD */}
        <section className={s.hood} aria-labelledby="hood-h">
          <h2 id="hood-h" className={s.h2}>Under the hood</h2>
          <div className={s.pipeline}>
            <div><b>Qwen</b><span>reads the buyer’s message into exact requirements, in any unit and language</span></div>
            <div><b>Nemotron agent</b><span>plans each turn, searches the catalogue and decides: ask, recommend or escalate</span></div>
            <div><b>Spec guardrail</b><span>blocks any recommendation that fails the datasheet check</span></div>
            <div><b>Sales handover</b><span>a complete request and a draft quote, waiting for approval</span></div>
          </div>
        </section>

        {/* CLOSE */}
        <section className={s.close}>
          <h2 className={s.closeH}>See it answer a real request.</h2>
          <a href="/demo" className={s.primary}>Try the live demo</a>
        </section>
      </main>

      <footer className={s.footer}>
        QuoteRep was built at Accel AI Innovate Berlin, December 2026. Kraus Pumpentechnik is a fictional demo company.
      </footer>
    </div>
  );
}
