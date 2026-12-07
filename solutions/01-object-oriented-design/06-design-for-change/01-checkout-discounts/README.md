# Reference Solution: Checkout Discounts

Complete solution for the [Checkout Discounts exercise](../../../../learning-path/01-object-oriented-design/06-design-for-change/exercises/01-checkout-discounts.md)
from [Stage 1, Lesson 06 — Design for Change](../../../../learning-path/01-object-oriented-design/06-design-for-change/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **14 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

One authoring moment worth keeping: the first fake-policy test failed
because `discount` and `total` getters each delegate (computed views),
so the recording policy saw the subtotal twice. The test was corrected
to assert both delegations — computed views recompute, by design.

## Files

| Path | What it is |
|---|---|
| `src/discount-policy.ts` | `DiscountPolicy` contract + `NoDiscount`, `PercentageDiscount`, `FixedAmountDiscount` (capped) |
| `src/checkout.ts` | Stable core: guarded lines, subtotal, delegated discount, computed total |
| `tests/checkout-discounts.test.ts` | Per-policy math, caps, guards, and the zero-edit fake-policy proof |

## How the variation point works

| Change request | Lands in |
|---|---|
| New promotion kind | One new `DiscountPolicy` implementation |
| Rate/amount tuning | That policy's constructor values |
| Line/subtotal rules | `Checkout` only (stable core, rarely) |

## Alternatives rejected

- **Promotion flags/codes inside `Checkout`** — axes fuse; each marketing
  request edits the core and its tests.
- **Discount registry/config framework** — speculative machinery; no
  evidenced need beyond constructor injection.
- **Uncapped fixed discounts** — a $500 coupon on a $30 cart producing
  a negative total; the cap belongs inside the policy that could break it.

## Honest limits

Policies see only the subtotal. Line-specific promotions
(buy-one-get-one on a SKU) would need a richer contract — a deliberate
contract redesign, per the lesson's §2.6, not a silent extension.
