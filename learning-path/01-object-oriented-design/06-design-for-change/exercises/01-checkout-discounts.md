# Exercise: Checkout Discounts

Apply Stage 1 Lesson 06 in a new domain. A complete reference solution
is always provided under
[`solutions/`](../../../../solutions/01-object-oriented-design/06-design-for-change/01-checkout-discounts/README.md)
— compare your variation point and tests against it.

## Roadmap location

- **Stage / topic:** 1 — Object-Oriented Design Fundamentals / 06 Design for Change
- **Prerequisites:** [Lesson 06 — Design for Change](../README.md)
- **Reference pages:**
  [GRASP](../../../../reference/design-principles/grasp.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — promotions multiply

Checkout v1 has one promotion: 10% off with code `SAVE10`, hard-coded
as an `if` in the total calculation. Marketing's roadmap:

- “Welcome offer: $5 off” (fixed amount, next month);
- “Students get 25%” (this term);
- “Buy-one-get-one next quarter — rules not yet decided.”

Every promotion currently means editing checkout math and its tests.

## Requirements

Put the volatile part behind one variation point (plus tests):

- `DiscountPolicy` contract: `discountFor(subtotal)`;
- implementations: `NoDiscount` (default, 0), `PercentageDiscount`
  (validated 0–100), `FixedAmountDiscount` (validated `>= 0`, capped
  at the subtotal so totals never go negative);
- `Checkout(policy = NoDiscount)`: guarded lines (merge/reprice rules
  as in earlier cart work), copy-out `lines`, computed `subtotal`,
  delegated `discount`, computed `total = subtotal − discount`;
- a new promotion kind must be addable with **zero edits to `Checkout`** —
  proved in tests with a literal fake policy.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- No promotion flags/strings inside `Checkout`; no config machinery.
- Null policy rejected at run time (JavaScript callers).

## Your tasks

1. Name the stable core vs. volatile edge in one sentence each.
2. Policies first (one contract, three implementations, own guards).
3. `Checkout` with delegation-only discount logic.
4. Fake-policy test: invent any rule (e.g. “$4 off everything”) and
   drive the checkout with it, unmodified.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Subtotal/total correct with no discount (default).
- [ ] Percentage and fixed policies compute correctly; fixed capped at subtotal.
- [ ] Invalid rates/amounts rejected at policy construction.
- [ ] A novel fake policy works with zero `Checkout` edits (proven, not claimed).
- [ ] Line guards/snapshots behave (invalid adds change nothing).
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — discount is the volatile edge</summary>

Lines/subtotal are stable core; promotion rules are marketing-volatile.
The contract belongs exactly on that boundary.
</details>

<details>
<summary>Hint 2 — cap inside the policy</summary>

`FixedAmountDiscount.discountFor` returns `min(amount, subtotal)` —
the never-negative guarantee lives with the rule that could break it.
</details>

<details>
<summary>Hint 3 — computed total</summary>

`total` = subtotal − delegated discount, every access. No stored
total means no desync when policies change.
</details>

<details>
<summary>Hint 4 — fake first, framework never</summary>

An object literal `{ discountFor: (s) => 4 }` in tests is the whole
openness proof. Resist building a registry for it.
</details>

## Suggested tests

- Behavior to prove: each policy's math; default no-discount; cap.
- Edge cases: 0%/100% rates, fixed > subtotal, invalid policy
  construction, null policy, repricing rejection.

## Reflection

- Which promotion would *break* your contract (need line-level detail,
  not just subtotal)? What does that teach about contract placement?
- Where is your premature-abstraction line: would you add a discount
  *registry* now? Argue with §2.4 evidence rules.
- Count edited files for “students 25%”: if > 1 new class + wiring,
  redraw the seam.

## Reference solution

Always provided: [Checkout Discounts reference solution](../../../../solutions/01-object-oriented-design/06-design-for-change/01-checkout-discounts/README.md)
— `solutions/01-object-oriented-design/06-design-for-change/01-checkout-discounts/`
with its own `package.json`, `src/discount-policy.ts`, `src/checkout.ts`,
and `tests/checkout-discounts.test.ts` (14 tests passing, typecheck clean).
