# Example: Shopping Cart — Encapsulation and Abstraction

A small, self-contained lab for
[Lesson 02 — Encapsulation and Abstraction](../../README.md). One class,
hidden state, behavior-only mutation, tests that prove the protection works.

## Run it

From this folder (`examples/shopping-cart/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **23 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
exact versions pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/shopping-cart.ts` | `ShoppingCart`: `#lines` hidden, copy-out `lines`, computed `total`, guarded `addItem`/`removeItem` |
| `tests/shopping-cart.test.ts` | Vitest tests as behavior sentences |
| `package.json` / `package-lock.json` | This lab's own independent package |
| `tsconfig.json` | Strict TypeScript settings |

## What to notice, idea by idea

1. **Information hiding** — `#lines` is runtime-private; no caller can
   reach the stored lines, only copies of them.
2. **Public interface vs. implementation** — callers use `addItem`,
   `removeItem`, `lines`, `total`, `summary`. Array storage is an
   implementation detail a `Map` could replace invisibly.
3. **Behavior vs. data exposure** — inspection data is exposed safely
   (snapshots, computed getters); change is exposed only as behavior.
4. **Protected state / invariants** — blank names, negative/NaN prices,
   non-whole quantities, and repricing all throw *before* mutation.
5. **No desync** — `total` is computed from lines on every access; there
   is no stored total for callers to corrupt.
6. **Compile-time vs. run-time privacy** — `readonly` on snapshots is a
   compiler promise; `#lines` is enforced while running. The tests prove
   both layers (a cast + assignment still cannot break the cart).

## Try this before reading the tests

Predict each outcome, then run one test or a 5-line scratch script:

1. `cart.lines[0].quantity = 999` via a cast — what happens to `cart.total`?
2. Push a fake line into a returned snapshot array — cart changed?
3. `addItem("Pen", 3)` after `addItem("Pen", 2.5)` — exception or merge?
4. `addItem("Pen", -1)` and `addItem("Pen", 1, 1.5)` — which error type each?
5. Assign `(cart as {total:number}).total = 0` — compile-time vs run-time?

## Honest limits of this lab

- Copies are made on every `lines` access: fine at this scale, a real
  cost to revisit for huge carts (see Lesson 01's static-counter honesty).
- No per-line removal by quantity, no checkout/payment (later stages).
- `summary()` formatting is a convenience, not a receipt/order model.
