# Example: Checkout — GRASP Assignments

A small, self-contained lab for
[Stage 3, Lesson 01 — GRASP](../../README.md). One checkout flow, every
responsibility assigned by a named GRASP question.

## Run it

From this folder (`examples/checkout/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **17 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/product.ts` | Facts: validated sku/name/price (Information Expert) |
| `src/order.ts` | Expert subtotal + Creator of lines + lifecycle refusals |
| `src/payment-provider.ts` | Protected variation: Card/Cash behind one contract |
| `src/order-id-generator.ts` | Pure Fabrication: sequential ORD-0001… ids |
| `src/order-repository.ts` | Indirection: in-memory repository behind a contract |
| `src/receipt-formatter.ts` | Pure Fabrication support: presentation contract + plain text |
| `src/place-order-service.ts` | Controller: assert → charge → place → save → format |
| `tests/checkout.test.ts` | Per-assignment proofs incl. fake-everything sequencing |

## GRASP map (quick version)

| Job | Owner | Question |
|---|---|---|
| Order total | `Order.subtotal` | Information Expert |
| Order lines | `Order.addLine` | Creator |
| Place-order workflow | `PlaceOrderService` | Controller |
| Payment variation | `PaymentProvider` contract | Protected Variations + Polymorphism |
| Id issuance / receipt text | Generator / Formatter | Pure Fabrication |
| Storage reach | `OrderRepository` contract | Indirection |

## Try this before reading the tests

Predict, then run:

1. Begin two checkouts — ids?
2. Decline the card (fake throwing provider) — order state, repo size?
3. Swap cash for card — which files edit? (Target: assembly only.)
4. Recompute the total in `PlaceOrderService` — which principle dies?

## Honest limits of this lab

- Providers format strings; no real gateway/network (behind contracts).
- Repository is in-memory; persistence boundaries are Stage 9/10.
- One controller workflow only — coordinator creep is the §8 warning.
