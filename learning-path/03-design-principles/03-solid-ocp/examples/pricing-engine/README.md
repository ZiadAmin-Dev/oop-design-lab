# Example: Pricing Engine — OCP

A small, self-contained lab for
[Stage 3, Lesson 03 — OCP](../../README.md). Promotions are the variation
axis; the engine is the closed core that never edits for a new kind.

## Run it

From this folder (`examples/pricing-engine/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **11 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/promotion.ts` | `Promotion` contract (lines + running subtotal) + Percentage/Fixed kinds |
| `src/buy-one-get-one-promotion.ts` | Line-detail kind: cheapest units free per pair |
| `src/pricing-engine.ts` | Closed core: validate → apply in order → cap → breakdown |
| `tests/pricing-engine.test.ts` | Stacking, capping, openness (fake kind), and validation proofs |

## What to notice, idea by idea

1. **Contract width is extensibility width** — BOGO needs lines, not subtotal.
2. **Closed core, defended invariants** — engine caps every discount at the running total, omits zeros, validates before delegating.
3. **Openness is testable** — a literal fake promotion joins with zero engine edits.
4. **Sequential semantics are explicit** — each promotion sees the *running* subtotal; order is assembly order.

## Try this before reading the tests

Predict, then run:

1. Stack 10% then $2 fixed on a $30 basket — breakdown?
2. Greedy promotion returning 9999 first — total and second promo?
3. BOGO on 5 units with prices [10, 10, 2.50×3] — discount?
4. Hypothetical “students 25%”: files edited in switch vs. engine design?

## Honest limits of this lab

- Promotion interaction is sequential-only (no exclusivity groups) —
  a core redesign, named in the lesson, not smuggled in.
- Prices are teaching numbers; currency rounding is Stage 10+/case-study territory.
- Assembly is manual wiring; containers are Stage 4.
