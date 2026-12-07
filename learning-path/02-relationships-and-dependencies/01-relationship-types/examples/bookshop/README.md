# Example: Bookshop — Relationship Types

A small, self-contained lab for
[Stage 2, Lesson 01 — Relationship Types](../../README.md). Four link
kinds in one model, each proven by a lifecycle test.

## Run it

From this folder (`examples/bookshop/`):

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
| `src/book.ts` | Independent aggregate part (isbn/title/price) |
| `src/book-store.ts` | `BookStore` contract + `BookshopCatalog` (aggregation) |
| `src/order.ts` | Composition owner: internal lines, snapshot views, customer link |
| `src/customer.ts` | Bidirectional association owner (`placeOrder`) |
| `src/receipt-formatter.ts` | Per-call dependency contract + plain-text implementation |
| `src/receipt-generator.ts` | Stateless generator holding no formatter |
| `tests/bookshop.test.ts` | Removal-survival, snapshot, link-consistency, and swap proofs |

## What to notice, idea by idea

1. **Aggregation survives removal** — a removed book is the same living
   object, orderable again immediately.
2. **Composition hides its parts** — lines exist only inside the order;
   callers receive snapshots, never owned lines.
3. **Association needs a keeper** — `placeOrder`/`attachCustomer`
   maintain both sides; stealing an order is refused atomically.
4. **Dependency holds nothing** — the generator swaps formatters per
   call with zero carried state.

## Try this before reading the tests

Predict, then run:

1. Remove a book from the catalog, then order it — subtotal?
2. Mutate a returned line snapshot — order subtotal moves?
3. Place the same order twice with two customers — second error wording?
4. Hand the generator two formatters back-to-back — state between calls?

## Honest limits of this lab

- In-memory only; deletion cascades in storage are Lesson 02's topic.
- One customer per order enforced; multi-customer splits are out of scope.
- Receipt formatting is plain text behind the same dependency contract.
