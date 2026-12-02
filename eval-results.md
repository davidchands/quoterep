# QuoteRep eval — 20 simulated buyer requests with known correct products

Run with `npx tsx scripts/eval.ts` (test cases in `scripts/cases.ts`).

| Setup | Correct product | Avg latency | Tokens in/out | Cost per 1,000 requests* |
|---|---|---|---|---|
| QuoteRep (gpt-4.1-mini + code checks) | 20/20 (100%) | 1.63s | 311/57 | ≈ $0.22 |
| LLM-only (gpt-4.1-mini) | 15/20 (75%) | 1.25s | 1400/41 | ≈ $0.63 |
| QuoteRep pipeline on gpt-4.1 | 20/20 (100%) | 0.93s | 311/57 | ≈ $1.08 |
| LLM-only (gpt-4.1) | 15/20 (75%) | 0.74s | 1400/4 | ≈ $2.83 |

\* Computed from the measured average tokens at OpenAI list prices (gpt-4.1-mini $0.40 / $1.60, gpt-4.1 $2.00 / $8.00 per 1M input/output tokens).

**Takeaway:** a model choosing on its own picks the wrong product 1 time in 4. With QuoteRep's code checks, even the small model gets every request right, at about 1/13 of the cost of the large model alone.
