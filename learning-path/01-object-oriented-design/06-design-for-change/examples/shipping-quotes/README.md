# Example: Shipping Quotes — Design for Change

A small, self-contained lab for
[Stage 1, Lesson 06 — Design for Change](../../README.md). One stable
coordinator, volatile rate policies behind a two-method contract.

## Run it

From this folder (`examples/shipping-quotes/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **12 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/shipping-rate-policy.ts` | `ShippingRatePolicy` contract + `StandardShippingPolicy` + `ExpressShippingPolicy` |
| `src/quote-service.ts` | Stable core: validate parcel → ask policies → sort cheapest-first |
| `tests/shipping-quotes.test.ts` | Formula proofs, sorting, validation-before-delegation, pigeon-carrier openness proof |

## What to notice, idea by idea

1. **Stable core vs. volatile edge** — validation/sorting in the
   service (rarely changes); rates/carriers in policies (constantly).
2. **Open/closed, demonstrated** — a brand-new carrier policy joins
   with zero edits to `QuoteService` (test-proven).
3. **Validation placement** — parcel rules in the core, rate rules in
   each policy: guards live with what they govern.
4. **No speculative machinery** — no config files, registries, or
   factories: one contract, earned by evidenced variation.

## Try this before reading the tests

Predict, then run:

1. Fuel surcharge +12% for standard only — which files edit?
2. Add the pigeon carrier from the tests — which files edit?
3. Quote weight `0` — who refuses, and were policies asked?
4. Hypothetical plugin SDK from §2.5: which *current* change would it
   make slower? (If none, it is ceremony.)

## Honest limits of this lab

- Pricing formulas are linear teaching stand-ins; real carrier rating
  is messier — behind the same contract.
- No currency, zones-as-data, or async carrier APIs (new axes would
  be deliberate contract redesigns, per Lesson §2.6).
- Assembly is manual wiring; DI/containers are Stage 4.
