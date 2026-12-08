# Example: Bakery Orders — Dependency Fundamentals

A small, self-contained lab for
[Stage 4, Lesson 01 — Dependency Fundamentals](../../README.md). One
bakery counter whose four dependencies are each visible and classified.

## Run it

From this folder (`examples/bakery-orders/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **14 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is | Classification |
|---|---|---|
| `src/order-desk.ts` | Business policy: cutoff, stock, paid — sequenced refusals | business core |
| `src/stock-ledger.ts` | `StockLedger` contract + in-memory impl (Map) | concept: business; impl: infrastructure |
| `src/clock.ts` | `Clock` contract + `SystemClock` / `FixedClock` | external ambient (time) |
| `src/payment-gateway.ts` | `PaymentGateway` contract + recording demo | external vendor |
| `src/receipt-printer.ts` | `ReceiptPrinter` contract + memory impl | infrastructure device |
| `src/validation.ts` | Shared guards, one home | — |
| `tests/bakery-orders.test.ts` | Sequencing and stand-in honesty proofs | — |

## What to notice, idea by idea

1. **Two faces** — the desk *knows* four contracts (compile-time) but
   runs on whatever instances assembly hands it (runtime).
2. **Classification at the boundary** — stock concept = business;
   its Map implementation = infrastructure; time/payment = external.
3. **Ambient made visible** — `new Date()` lives only in
   `SystemClock`; tests drive `FixedClock` instead.
4. **Refusals before side effects** — closed/sold-out never charge;
   a decline never reserves or prints.

## Try this before reading the tests

Predict, then run:

1. Order at exactly the cutoff minute: accepted or refused?
2. Declined payment: which collaborators changed state? (Target: none.)
3. Swap `DemoPaymentGateway` for a literal fake: which files edit?
   (Target: none — assembly only.)
4. Where would a real database-backed ledger attach? Which *kind* of
   dependency changed, and which stayed business?

## Honest limits of this lab

- Charge-then-reserve is not atomic; a real ledger transaction is a
  backend concern (Stage 10), deliberately out of scope.
- Stand-ins are in-memory teaching mechanisms behind the contracts;
  vendor SDKs (and their transitive weight) are discussed, not wired.
- Wiring is manual by design here; containers and Composition Root
  are Lesson 02's formalization of this same graph.
