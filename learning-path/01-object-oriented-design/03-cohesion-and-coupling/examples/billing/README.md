# Example: Billing — Cohesion and Coupling

A small, self-contained lab for
[Stage 1, Lesson 03 — Cohesion and Coupling](../../README.md). The §1 god
manager's features, restructured: five cohesive classes, three contracts,
zero concrete dependencies in the coordinator.

## Run it

From this folder (`examples/billing/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **14 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/invoice.ts` | Domain: guarded lines, copy-out snapshots, computed subtotal |
| `src/tax-policy.ts` | `TaxPolicy` contract + `VatTaxPolicy` |
| `src/invoice-formatter.ts` | `InvoiceFormatter` contract + plain-text implementation |
| `src/invoice-sender.ts` | `InvoiceSender` contract + recording log implementation |
| `src/billing-service.ts` | Coordinator over the three contracts only |
| `tests/billing.test.ts` | Per-piece cohesion proofs + fake-collaborator sequence proof |

## What to notice, idea by idea

1. **Cohesion you can list** — each class survives the
   describe-it-without-“and” test from the lesson.
2. **Loose coupling you can swap** — VAT 10→14, new layout, new delivery:
   one class (or one assembly argument) each, service untouched.
3. **Fakes prove looseness** — the checkout test drives the service with
   literal fakes for all three contracts and asserts the call sequence.
4. **Fail-fast stays honest** — empty invoice refuses before any
   collaborator is asked; the sender log proves it.

## Try this before reading the tests

Predict, then run:

1. Change VAT 10 → 14 in a scratch assembly — which files edit? (Target: none in `src/`.)
2. Hand the service a fake formatter returning `"RECEIPT"` — output?
3. Empty invoice checkout — who is asked, who refuses?
4. Where would a “save to database” duty live — and in which existing class must it *not* go?

## Honest limits of this lab

- Tax is a single validated VAT rate; real jurisdictions are policy
  implementations behind the same contract.
- Sender records strings; real delivery hides behind `InvoiceSender`.
- No persistence boundary yet — Stage 9 territory, deliberately absent.
