# Exercise: Warehouse Inventory

Apply Stage 1 Lesson 02 in a new domain. A complete reference solution
is always provided under
[`solutions/`](../../../../solutions/01-object-oriented-design/02-responsibilities-and-boundaries/01-warehouse-inventory/README.md)
— compare your boundaries and tests against it.

## Roadmap location

- **Stage / topic:** 1 — Object-Oriented Design Fundamentals / 02 Responsibilities and Boundaries
- **Prerequisites:** [Lesson 02 — Responsibilities and Boundaries](../README.md)
- **Reference pages:**
  [GRASP](../../../../reference/design-principles/grasp.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — the god class to retire

`WarehouseManager` currently: registers items, tracks quantities,
decides what's selling, builds restock lists, sends low-stock alerts,
prints stock reports, and formats CSV exports. Every change — new
alert wording, new counting rule, new export format — edits the same
class and re-tests the world.

## Requirements

Split it along know/do/refuse seams (plus tests):

- `StockItem(sku, name, quantityOnHand)`: domain object owning its
  quantity — validated whole numbers, `sell` refuses overselling,
  `addStock` restocks; no outside assignment of quantity;
- `Warehouse`: Creator + collection Expert — `registerItem` (duplicate
  SKUs rejected), `findBySku`, copy-out `items`, `lowStockItems(threshold)`,
  `totalUnits()`;
- `StockAlerter` contract + a recording implementation: announcing is
  its only job (pure fabrication, one sentence);
- `StockService(warehouse, alerter, threshold)`: coordinator only —
  `checkLowStock(sku)` alerts exactly once when at/below threshold,
  unknown SKUs throw without alerting; `receiveStock(sku, qty)`
  delegates to the item.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- No god class, no public quantity fields, no service-side storage.
- Threshold and quantities are whole numbers `>= 0` (`RangeError`).

## Your tasks

1. List `WarehouseManager`'s reasons to change; group them into boundaries.
2. `StockItem` first: quantity guards alone, tested alone.
3. `Warehouse` second: creation, uniqueness, queries.
4. Alerter contract + log implementation (copy-out messages).
5. `StockService` last: sequencing only. Predict the alert log for
   stocked vs. low vs. unknown SKUs before running.
6. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Item refuses oversell/invalid restock; quantity unchanged on failure.
- [ ] Warehouse rejects duplicate SKUs; snapshot array cannot corrupt it.
- [ ] Low-stock query and total units answered by the warehouse.
- [ ] Service alerts exactly once when low, never when stocked/unknown.
- [ ] Failed adds/checks change no counts and send no alerts.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — seams before classes</summary>

Group the god class's methods by *why they change*: quantity rules,
collection rules, announcing, workflow. Those groups are your classes.
</details>

<details>
<summary>Hint 2 — creator owns uniqueness</summary>

Registration (and its duplicate check) sits in the warehouse that
holds the collection — callers never pre-check SKUs.
</details>

<details>
<summary>Hint 3 — service stores nothing</summary>

If your service keeps its own item list or quantities, it has become
the god class again. Find → compare → alert is the whole job.
</details>

<details>
<summary>Hint 4 — threshold is policy, inject it</summary>

Pass the threshold to the service constructor (validated whole `>= 0`)
rather than hard-coding a magic number inside the check.
</details>

## Suggested tests

- Behavior to prove: per-boundary rules; alert exactly-once; fail-fast
  with empty alert log on unknown SKU.
- Edge cases: sell-to-exactly-zero, threshold boundary (at = low),
  duplicate SKU differing by case, fractional quantities.

## Reflection

- Which boundary was hardest to draw, and what know/do/refuse sentence
  settled it?
- Where could coordinator creep start in your service? Name the line.
- What new requirement would force a fifth boundary (e.g. reporting)?
  Sketch its one-sentence responsibility before coding it.

## Reference solution

Always provided: [Warehouse Inventory reference solution](../../../../solutions/01-object-oriented-design/02-responsibilities-and-boundaries/01-warehouse-inventory/README.md)
— `solutions/01-object-oriented-design/02-responsibilities-and-boundaries/01-warehouse-inventory/`
with its own `package.json`, `src/stock-item.ts`, `src/warehouse.ts`,
`src/stock-alerter.ts`, `src/stock-service.ts`, and
`tests/warehouse-inventory.test.ts` (13 tests passing, typecheck clean).
