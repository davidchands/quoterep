import s from "./landing.module.css";
import HeroDemo from "./HeroDemo";
import Guardrail from "./Guardrail";
import PumpHero from "./PumpHero";

const INDUSTRIES = ["Pumps", "Valves", "Seals", "Bearings", "Sensors", "Drives", "Compressors", "Fittings", "Cables & connectors", "Machine spare parts", "Filters", "Hydraulics"];

const FAQ = [
  ["Where do the answers come from?", "Only from your own datasheets and price list. You check the product table once before QuoteRep goes live, and every answer cites its source."],
  ["What if a buyer asks for something you don’t make?", "QuoteRep says so plainly and sends the request to your engineers. It never invents a product or a spec."],
  ["Does a quote go out automatically?", "No. Your sales team gets a complete request and a draft reply. A person approves every quote."],
  ["Where is our data processed?", "QuoteRep runs on open models (Qwen and NVIDIA Nemotron) through Nebius Token Factory, a European provider. Your data is never used for training, and large customers can run the same models on their own servers."],
  ["Which languages does it speak?", "German and English out of the box. Buyers write the way they normally would, in bar or psi, m³/h or l/min."],
];

export default function Landing() {
  return (
    <div className={s.page} id="top">
      <header className={s.nav}>
        <a href="/" className={s.wordmark} aria-label="QuoteRep home">
          <svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
            <circle cx="12.5" cy="12.5" r="9" fill="none" stroke="currentColor" strokeWidth="3.4" />
            <rect x="18.5" y="19.5" width="8" height="3.6" transform="rotate(45 22.5 21.3)" fill="var(--signal)" />
          </svg>
          QuoteRep
        </a>
        <nav className={s.links} aria-label="Sections">
          <a href="#how"><span>01</span> How it works</a>
          <a href="#guard"><span>02</span> Guardrail</a>
          <a href="#hood"><span>03</span> Under the hood</a>
          <a href="#faq"><span>04</span> Questions</a>
        </nav>
        <a href="/demo" className={s.btnPrimary}>Try the live demo</a>
      </header>

      <main>
        <section className={s.hero}>
          <div className={s.heroCopy}>
            <p className={s.status}><span className={s.pulse} /> Live demo online</p>
            <h1 className={s.display}>Quotes in 30&nbsp;seconds.</h1>
            <p className={s.lede}>
              QuoteRep is an AI sales engineer for industrial suppliers. Buyers describe what they need on your website.
              It finds the right product in your datasheets, checks every spec, and hands your sales team a complete quote request.
            </p>
            <div className={s.ctas}>
              <a href="/demo" className={s.btnPrimary}>Try the live demo</a>
              <a href="#watch" className={s.btnGhost}>Watch it work</a>
            </div>
            <dl className={s.heroFacts}>
              <div><dt>Today</dt><dd>4 days, 5 emails</dd></div>
              <div><dt>With QuoteRep</dt><dd>30 seconds, 0 emails</dd></div>
            </dl>
          </div>
          <PumpHero />
        </section>

        <div className={s.marquee} aria-label="Built for suppliers of">
          <div className={s.marqueeTrack}>
            {[...INDUSTRIES, ...INDUSTRIES].map((x, i) => (
              <span key={i} aria-hidden={i >= INDUSTRIES.length}>{x}</span>
            ))}
          </div>
        </div>

        <section id="watch" className={s.section}>
          <div className={s.secHead}>
            <span className={s.secNo}>(00)</span>
            <h2 className={s.h2}>A vague request in. A checked quote out.</h2>
            <p className={s.secLede}>The buyer writes in their own words. QuoteRep reads the datasheets, checks every number and fills in the request for your sales team.</p>
          </div>
          <div className={s.watchStage}>
            <HeroDemo />
          </div>
        </section>

        <section id="how" className={s.section}>
          <div className={s.secHead}>
            <span className={s.secNo}>(01)</span>
            <h2 className={s.h2}>Live on your website in an afternoon.</h2>
            <p className={s.secLede}>Three steps. No new software for your sales team to learn.</p>
          </div>
          <div className={s.steps}>
            <article className={s.step}>
              <div className={s.stepTop}><span className={s.mono}>01 / 03</span><h3>Upload your datasheets</h3></div>
              <p>QuoteRep reads your PDFs and price list and builds a product table. Your team checks it once.</p>
              <div className={s.mockSheets} aria-hidden="true">
                <div className={s.pdfs}><i>PDF</i><i>PDF</i><i>PDF</i></div>
                <div className={s.arrow} />
                <div className={s.table}>
                  {["KP-400 Inox · 45 bar · 22 m³/h", "HY-40 Hygienic · 8 bar · 40 m³/h", "CH-50 Chemical · 25 bar · ATEX"].map((r, i) => (
                    <span key={r} style={{ animationDelay: `${i * 0.6}s` }}>{r}</span>
                  ))}
                </div>
              </div>
            </article>
            <article className={s.step}>
              <div className={s.stepTop}><span className={s.mono}>02 / 03</span><h3>Buyers ask in their own words</h3></div>
              <p>It asks only for what’s missing, checks the specs and recommends the product that fits.</p>
              <div className={s.mockChat} aria-hidden="true">
                <span className={s.mcBuyer}>Pumps for a dairy, 8 bar, 250 l/min</span>
                <span className={s.mcAgent}>What’s the fluid temperature?</span>
                <span className={s.mcBuyer}>About 75 °C</span>
                <span className={s.mcAgent}>KP-200 Inox fits. All specs pass.</span>
              </div>
            </article>
            <article className={s.step}>
              <div className={s.stepTop}><span className={s.mono}>03 / 03</span><h3>Your sales team approves</h3></div>
              <p>Requests arrive complete and sorted by order value, with a draft quote ready to send.</p>
              <div className={s.mockInbox} aria-hidden="true">
                <div><b>Chemical plant, Poland</b><span>€44,800</span></div>
                <div><b>Food plant, Austria</b><span>€42,000</span></div>
                <div className={s.mockApprove}><b>Draft quote ready</b><em>Approve &amp; send</em></div>
              </div>
            </article>
          </div>
        </section>

        <section id="guard" className={s.section}>
          <div className={s.secHead}>
            <span className={s.secNo}>(02)</span>
            <h2 className={s.h2}>It never guesses.</h2>
            <p className={s.secLede}>
              The AI holds the conversation. Software checks the facts. Every product the agent picks is compared with the
              datasheet before a buyer or salesperson sees it.
            </p>
          </div>
          <Guardrail />
        </section>

        <section id="hood" className={s.section}>
          <div className={s.secHead}>
            <span className={s.secNo}>(03)</span>
            <h2 className={s.h2}>Language models talk. Code checks the facts.</h2>
            <p className={s.secLede}>Each part has one job. Both models are open and run on Nebius Token Factory.</p>
          </div>
          <div className={s.pipe}>
            <div className={s.pipeLine} aria-hidden="true"><i /></div>
            {[
              ["Qwen3-30B", "Understands", "Turns the buyer’s message into exact requirements, in any unit and in German or English."],
              ["Nemotron 3 Ultra", "Decides", "The agent. Gets the checked matches, then asks, recommends or sends the request to an engineer."],
              ["Code", "Checks", "Compares every spec with the datasheet and blocks any pick that fails."],
              ["Sales", "Approves", "Gets a complete request and a draft quote. Nothing is sent without a person."],
            ].map(([who, verb, text]) => (
              <div key={who} className={s.node}>
                <span className={s.nodeDot} />
                <span className={s.mono}>{verb}</span>
                <h3>{who}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <dl className={s.proof}>
            <div><dt>20 / 20</dt><dd>right product in my test of 20 buyer requests</dd></div>
            <div><dt>~1.5 s</dt><dd>for the agent to decide, once the request is read</dd></div>
            <div><dt>0</dt><dd>specs guessed: every number is checked in code</dd></div>
          </dl>
        </section>

        <section id="faq" className={s.section}>
          <div className={s.secHead}>
            <span className={s.secNo}>(04)</span>
            <h2 className={s.h2}>Questions.</h2>
          </div>
          <div className={s.faq}>
            {FAQ.map(([q, a], i) => (
              <details key={q} className={s.qa} open={i === 0}>
                <summary><span className={s.mono}>{String(i + 1).padStart(2, "0")}</span>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.close}>
          <h2 className={s.closeH}>Your catalogue, answering buyers.</h2>
          <div className={s.ctas}>
            <a href="/demo" className={s.btnPrimary}>Try the live demo</a>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <span>QuoteRep · Built at Accel AI Innovate Berlin, December 2026</span>
        <span>Kraus Pumpentechnik is a fictional demo company.</span>
        <a href="#top">Back to top</a>
      </footer>
    </div>
  );
}
