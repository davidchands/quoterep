<p align="center">
  <img src="docs/images/banner.svg" alt="QuoteRep: quotes in 30 seconds" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black" alt="Next.js 15">
  <img src="https://img.shields.io/badge/TypeScript-5-3178c6" alt="TypeScript">
  <img src="https://img.shields.io/badge/eval-20%2F20%20correct-8FDB6E" alt="Eval: 20 of 20 correct">
</p>

<p align="center">
  <b>An AI sales engineer for industrial suppliers.</b><br>
  Buyers describe what they need. QuoteRep finds the right product in the supplier’s datasheets, checks every spec, and hands sales a complete quote request.
</p>

<p align="center">
  <a href="https://quoterep-iota.vercel.app/demo"><b>Try the live demo</b></a> · <a href="https://quoterep-iota.vercel.app/">Website</a>
</p>

---

## Contents

- [The problem](#the-problem)
- [What it does](#what-it-does)
- [Quick start](#quick-start)
- [How it works](#how-it-works)
- [How accurate is it?](#how-accurate-is-it)
- [Project structure](#project-structure) · [Roadmap](#roadmap)

---

## The problem

A buyer needs 6 pumps and sends a supplier a vague form: *“Need pumps, please send an offer.”*

| Today | With QuoteRep |
|---|---|
| Sales emails back for the missing specs | Asks for exactly what’s missing |
| An engineer checks the datasheets | Code checks every spec in seconds |
| Quote goes out after **~4 days** | Complete request in **~30 seconds** |

---

## What it does

<img src="docs/images/demo.png" alt="Demo: the buyer chats on the supplier's website (left) while the quote request fills in for the sales team (right)" width="100%">

- **Left:** what the buyer sees, a chat on the supplier’s website.
- **Right:** what sales gets, the requirements, the recommended product with every spec checked, the order value and a draft quote.
- **No match?** It never guesses. The request goes to a human engineer.

---

## Quick start

```bash
git clone https://github.com/davidchands/quoterep.git
cd quoterep
npm install
cp .env.example .env.local   # add one API key (see below)
npm run dev                  # open http://localhost:3000/demo
```

| Variable | What it does |
|---|---|
| `NEBIUS_API_KEY` | Runs on open models via Nebius Token Factory |
| `OPENAI_API_KEY` | Runs on OpenAI instead (used if no Nebius key) |
| `EXTRACT_MODEL` · `AGENT_MODEL` | Optional: choose the models yourself |

No key? The demo still runs with template replies, so it never breaks.

**Deploy:** import the repo in [Vercel](https://vercel.com/new), add the key, done.

---

## How it works

<img src="docs/images/how-it-works.svg" alt="Buyer → model understands → agent decides → code checks → sales" width="100%">

| Step | Who | What happens |
|---|---|---|
| Understand | Small model | Turns the message into exact specs (any unit, English or German) |
| Decide | Agent model | Searches the catalogue, then asks, recommends or escalates |
| Check | Code | Compares every number with the datasheet and blocks wrong picks |
| Approve | Sales team | Gets a complete request and a draft quote |

**The AI holds the conversation. The code decides what’s true.**

---

## How accurate is it?

20 buyer requests where the right product is known ([full results](eval-results.md)):

| Setup | Right product | Cost per 1,000 requests |
|---|---|---|
| **QuoteRep (small model + code checks)** | **20/20** | **≈ $0.22** |
| Small model alone | 15/20 | ≈ $0.63 |
| Large model alone | 15/20 | ≈ $2.83 |

A model on its own picks the wrong product 1 time in 4. With the checks, even a small model gets every one right.

Run it yourself (needs an API key in your shell): `npm run eval`

---

## Project structure

| File | What’s in it |
|---|---|
| `app/page.tsx` | Product website |
| `app/demo/page.tsx` | The live demo |
| `lib/agent.ts` | The agent: tools, guardrail, decisions |
| `lib/engine.ts` | Catalogue search and spec checks |
| `lib/catalog.ts` | Demo catalogue: 30 pumps from a fictional supplier |
| `scripts/eval.ts` | The accuracy test |

---

## Roadmap

- [x] Agent that asks, recommends or escalates
- [x] Spec checks in code, with a guardrail
- [x] Accuracy test against a model alone
- [ ] Upload your own PDF datasheets
- [ ] Collect buyer contact details (with consent)
- [ ] Send requests straight to HubSpot / Salesforce
- [ ] One-line embed for any website

---

<p align="center">
  Built solo by David Chandika at Accel AI Innovate Berlin, December 2026.<br>
  <sub>Kraus Pumpentechnik is a fictional demo company.</sub>
</p>
