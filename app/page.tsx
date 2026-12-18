import s from "./landing.module.css";
import ProductWindow from "./ProductWindow";
import Reveal from "./Reveal";

const FAQ = [
  ["Where do the answers come from?", "Only from your own datasheets and price list. Your team checks the product table once before QuoteRep goes live, and every answer cites its source."],
  ["What if a buyer asks for something you don’t make?", "QuoteRep says so plainly and sends the request to your engineers. It never invents a product or a spec."],
  ["Does a quote go out automatically?", "No. Your sales team gets a complete request and a short draft reply. A person approves every quote."],
  ["Where is our data processed?", "On open models (Qwen and NVIDIA Nemotron) through Nebius Token Factory, a European provider. Because the models are open, large customers can run them on their own servers."],
  ["Which languages and units does it handle?", "German and English out of the box. Buyers write the way they normally do: bar or psi, m³/h or l/min, °C or °F."],
  ["How long does setup take?", "An afternoon. You send your datasheets, check the product table, and paste one line of code into your website."],
];

const Tick = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Cross = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
);

export default function Landing() {
  return (
    <div className={s.page} id="top">
      <header className={s.nav}>
        <div className={s.navInner}>
          <a href="/" className={s.wordmark} aria-label="QuoteRep home">
            <svg viewBox="0 0 28 28" width="24" height="24" aria-hidden="true">
              <circle cx="12.5" cy="12.5" r="9" fill="none" stroke="currentColor" strokeWidth="3.4" />
              <rect x="18.5" y="19.5" width="8" height="3.6" transform="rotate(45 22.5 21.3)" fill="#F2600C" />
            </svg>
            QuoteRep
          </a>
          <nav className={s.links} aria-label="Sections">
            <a href="#product">Product</a>
            <a href="#how">How it works</a>
            <a href="#accuracy">Accuracy</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a href="/demo" className={s.navBtn}>Try the demo</a>
        </div>
      </header>

      <main>
        <section className={s.hero}>
          <h1 className={s.h1}>Turn your datasheets into a sales&nbsp;engineer.</h1>
          <p className={s.lede}>
            QuoteRep answers industrial buyers on your website, checks every spec against your datasheets and hands your
            sales team a complete quote request. In 30 seconds instead of 4 days.
          </p>
          <div className={s.ctas}>
            <a href="/demo" className={s.btnDark}>Try the live demo</a>
            <a href="#how" className={s.btnLight}>See how it works</a>
          </div>
          <p className={s.forWho}>Built for pump, valve and component suppliers.</p>
          <ProductWindow />
        </section>

        {/* PRODUCT */}
        <section id="product" className={s.section}>
          <div className={s.head}>
            <h2 className={s.h2}>Everything a good sales engineer does. Without the four-day wait.</h2>
          </div>

          <Reveal className={s.bento}>
            <article className={`${s.card} ${s.span3}`}>
              <div className={s.cardText}>
                <h3>Asks only for what’s missing</h3>
                <p>Buyers write the way they talk. QuoteRep spots the one value it still needs and asks for it.</p>
              </div>
              <div className={s.miniChat}>
                <span className={s.mBuyer}>Pumps for a dairy, 8 bar, 250 l/min.</span>
                <span className={s.mAgent}>Got it: 8 bar and 15 m³/h. What’s the fluid temperature?</span>
                <span className={s.mBuyer}>About 75 °C.</span>
              </div>
            </article>

            <article className={`${s.card} ${s.span3}`}>
              <div className={s.cardText}>
                <h3>Checks every number against your datasheets</h3>
                <p>The AI holds the conversation. Software checks the facts, and blocks any pick that doesn’t fit.</p>
              </div>
              <div className={s.miniTable}>
                <div className={s.mtHead}><span>Product</span><span>Pressure</span><span>Flow</span><span /></div>
                <div className={s.mtRow}><b>KP-400 Inox</b><span>45 bar</span><span>22 m³/h</span><span className={s.ok}><Tick /> Fits</span></div>
                <div className={s.mtRow}><b>KP-500 Inox</b><span>40 bar</span><span>45 m³/h</span><span className={s.ok}><Tick /> Fits</span></div>
                <div className={`${s.mtRow} ${s.mtBad}`}><b>KP-100 Standard</b><span>10 bar</span><span>8 m³/h</span><span className={s.bad}><Cross /> Blocked</span></div>
              </div>
            </article>

            <article className={`${s.card} ${s.span2}`}>
              <div className={s.cardText}>
                <h3>Knows when to hand over</h3>
                <p>Nothing in the catalogue fits? Your engineers get the request, not a guess.</p>
              </div>
              <div className={s.handover}>
                <span className={s.hoReq}>Chocolate, 40 bar, 120 °C</span>
                <span className={s.hoLine} aria-hidden="true" />
                <span className={s.hoTo}>Sent to an engineer</span>
              </div>
            </article>

            <article className={`${s.card} ${s.span2}`}>
              <div className={s.cardText}>
                <h3>Speaks your buyer’s units</h3>
                <p>psi or bar, l/min or m³/h, German or English. Converted before anything is checked.</p>
              </div>
              <ul className={s.units}>
                <li><span>870 psi</span><b>60 bar</b></li>
                <li><span>250 l/min</span><b>15 m³/h</b></li>
                <li><span>“Wir brauchen 3 Pumpen”</span><b>German reply</b></li>
              </ul>
            </article>

            <article className={`${s.card} ${s.span2}`}>
              <div className={s.cardText}>
                <h3>Lands in your CRM, sorted by value</h3>
                <p>Your team calls the €44,800 order first and the student project last.</p>
              </div>
              <ul className={s.inbox}>
                <li><span>Chemical plant, Poland</span><b>€44,800</b></li>
                <li><span>Food plant, Austria</span><b>€42,000</b></li>
                <li><span>Brewery, Bavaria</span><b>€8,600</b></li>
              </ul>
            </article>
          </Reveal>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className={`${s.section} ${s.tinted}`}>
          <div className={s.head}>
            <h2 className={s.h2}>Live on your website in an afternoon.</h2>
            <p className={s.sub}>No new software for your sales team to learn.</p>
          </div>
          <div className={s.steps}>
            <div className={s.step}>
              <h3><span>1</span>Send your datasheets</h3>
              <p>QuoteRep reads your PDFs and price list into a product table. Your team checks it once.</p>
              <ul className={s.files}>
                <li><i>PDF</i>KP-400-INOX.pdf<span>read</span></li>
                <li><i>PDF</i>HY-40-Hygienic.pdf<span>read</span></li>
                <li><i>XLS</i>Price list 2026.xlsx<span>read</span></li>
              </ul>
            </div>
            <div className={s.step}>
              <h3><span>2</span>Add one line to your site</h3>
              <p>A “Talk to a sales engineer” chat appears on your product pages.</p>
              <pre className={s.code}><code><span className={s.cTag}>&lt;script</span> <span className={s.cAttr}>src</span>=<span className={s.cStr}>&quot;/quoterep.js&quot;</span>{"\n"}        <span className={s.cAttr}>data-supplier</span>=<span className={s.cStr}>&quot;kraus&quot;</span><span className={s.cTag}>&gt;&lt;/script&gt;</span></code></pre>
            </div>
            <div className={s.step}>
              <h3><span>3</span>Approve and send</h3>
              <p>Complete requests arrive with a short draft quote. A person approves every one.</p>
              <div className={s.draft}>
                <b>Quote: 6 × KP-400 Inox</b>
                <span>€42,000 total, about 5 weeks to Austria</span>
                <em>Approve and send</em>
              </div>
            </div>
          </div>
        </section>

        {/* ACCURACY */}
        <section id="accuracy" className={s.section}>
          <div className={s.head}>
            <h2 className={s.h2}>Tested on 20 buyer requests with known answers.</h2>
            <p className={s.sub}>A language model picking pumps on its own got one in four wrong. With QuoteRep’s code checks, every answer was right.</p>
          </div>
          <div className={s.accGrid}>
            <Reveal className={s.chart}>
              <p className={s.chartTitle}>Right product, out of 20</p>
              {[
                { label: "QuoteRep: model + code checks", v: 20, win: true },
                { label: "Large model on its own", v: 15 },
                { label: "Small model on its own", v: 15 },
              ].map((r) => (
                <div key={r.label} className={`${s.barRow} ${r.win ? s.win : ""}`}>
                  <div className={s.barLabel}><span>{r.label}</span><b>{r.v}/20</b></div>
                  <div className={s.barTrack}><div className={s.barFill} style={{ width: `${(r.v / 20) * 100}%` }} /></div>
                </div>
              ))}
              <a className={s.chartLink} href="https://github.com/davidchands/quoterep/blob/main/eval-results.md">See the full results</a>
            </Reveal>
            <div className={s.stats}>
              <div><b>~1.5 s</b><span>for the agent to decide once a request is read</span></div>
              <div><b>&lt; 1 cent</b><span>in model costs per buyer request</span></div>
              <div className={s.models}>
                <span>Runs on open models in Europe</span>
                <p><b>Qwen3-30B</b> reads each request. <b>NVIDIA Nemotron 3 Ultra</b> decides what to do. Both run on Nebius Token Factory.</p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className={`${s.section} ${s.tinted}`}>
          <div className={s.head}>
            <h2 className={s.h2}>Questions suppliers ask.</h2>
          </div>
          <dl className={s.faq}>
            {FAQ.map(([q, a]) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={s.final}>
          <h2 className={s.finalH}>Answer your next buyer in 30 seconds.</h2>
          <div className={s.ctas}>
            <a href="/demo" className={s.btnDark}>Try the live demo</a>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <span>QuoteRep. Built at Accel AI Innovate Berlin, December 2026.</span>
        <span>Kraus Pumpentechnik is a fictional demo company.</span>
      </footer>
    </div>
  );
}
