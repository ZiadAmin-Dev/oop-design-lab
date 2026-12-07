# Example: Cafe Order — Object-Oriented Thinking

A small, self-contained lab for
[Stage 1, Lesson 01 — Object-Oriented Thinking](../../README.md). The
point is the journey: requirement sentences → filtered candidates →
responsibilities → behavior-oriented collaborating objects.

## Run it

From this folder (`examples/cafe-order/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **21 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/menu-item.ts` | Small value object: validated name + price |
| `src/discount-policy.ts` | `DiscountPolicy` contract, `NoDiscount`, `PercentageDiscount` |
| `src/order.ts` | The center: lines, lifecycle, delegated pricing |
| `src/receipt-printer.ts` | Printing collaborator contract + plain-text default |
| `tests/cafe-order.test.ts` | Responsibility proofs: delegation, lifecycle refusals, encapsulation |

## What to notice, idea by idea

1. **Filtering nouns** — *customer* stayed an actor; *Tuesday* never
   survived. Only order/menu-item/policy/printer became classes.
2. **Know / do / refuse** — every public member traces to one of the
   three responsibility questions in the lesson (§2.3).
3. **Behavior lives with data** — submit rules, merge rules, and
   pricing delegation sit inside `Order` and its policy, not callers.
4. **Collaborators by contract** — a recording discount policy and a
   fake printer slot in without touching `Order` (tests prove it).
5. **Ubiquitous language** — `subtotal`, `submit`, `MenuItem`: the cafe
   owner's words, in code and test names alike.

## Try this before reading the tests

Predict, then run:

1. Submit an empty order; add after submit; submit twice — messages?
2. Swap in a recording policy — what argument does it receive, when?
3. Mutate a returned line copy — totals move?
4. Which nouns from the requirements never became classes? Why not?

## Honest limits of this lab

- No payments, tables, or customer accounts — actors/external systems
  stay outside until a requirement gives them behavior (YAGNI).
- Discount is a single fixed percent; real pricing rules are a
  policy-implementation detail, which is exactly the point.
- Receipt formatting is plain text; presentation devices are the
  printer collaborator's problem, not the order's.
