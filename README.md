# QuoteRep — AI sales engineer for industrial catalogues

Industrial buyers wait days for a quote. QuoteRep answers from the company's own datasheets in seconds
and hands sales a complete, checked quote request.

## Run locally (5 min)
```bash
npm install
cp .env.example .env.local      # add NEBIUS_API_KEY + check model IDs
npm run dev                     # http://localhost:3000
```
No key? It still runs in **offline fallback** mode (regex + templates) — useful as a stage backup.

## Deploy (Vercel)
1. Push this folder to a GitHub repo → import in Vercel.
2. Environment variables: `NEBIUS_API_KEY`, `EXTRACT_MODEL`, `AGENT_MODEL`.
3. Open the URL in an **incognito** window and run the demo once.

## How it works
1. **Qwen (Token Factory)** — extracts structured requirements (pressure, flow, temp, quantity, food/ATEX, country…) from the chat, incl. unit conversion and German.
2. **Code** — searches the catalogue and checks every spec numerically (never guessed by a model).
3. **Nemotron (Token Factory)** — sales-engineer agent: decides what to ask next, recommends from the checked facts, cites the datasheet, or escalates to an engineer.
4. **Nemotron** — drafts the quote email for the salesperson to approve.

Files: `lib/catalog.ts` (30 demo pumps), `lib/engine.ts` (spec checks, quote card), `lib/llm.ts` (models + prompts), `app/page.tsx` (UI).

## Eval (numbers slide)
```bash
npx tsx scripts/eval.ts
```
Runs 20 simulated buyer requests (`scripts/cases.ts`) and compares:
- QuoteRep pipeline (open model + code checks) vs LLM-only (model picks from catalogue itself)
- + the same on GPT if `OPENAI_API_KEY` is set
Fill `PRICE_*` env vars from the pricing pages to get cost per 1,000 requests. Output: `eval-results.md`.

## Demo script (2 min)
1. Click chip **1** → QuoteRep asks for flow + temperature; card starts filling.
2. Click chip **2** → KP-400 Inox, all checks ✓, **€42,000**, "Ready for sales".
3. Click **Send to sales** → draft quote email for approval. Close it.
4. Click chip **3** (chocolate at 120 °C) → "outside range, flagged for an engineer" — *it never guesses.*
5. **Reset demo** before your slot.
