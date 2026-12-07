# Reference Solution: Warehouse Inventory

Complete solution for the [Warehouse Inventory exercise](../../../../learning-path/01-object-oriented-design/02-responsibilities-and-boundaries/exercises/01-warehouse-inventory.md)
from [Stage 1, Lesson 02 — Responsibilities and Boundaries](../../../../learning-path/01-object-oriented-design/02-responsibilities-and-boundaries/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **13 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/stock-item.ts` | Domain object: SKU/name/quantity with sell/restock guards |
| `src/warehouse.ts` | Collection: Creator, find, low-stock query, total units |
| `src/stock-alerter.ts` | `StockAlerter` contract + `MessageLogAlerter` |
| `src/stock-service.ts` | Coordinator: low-stock check + restock workflows only |
| `tests/warehouse-inventory.test.ts` | Per-boundary guards, alert-once, and fail-fast proofs |

## How the god class was split

| Former `WarehouseManager` duty | New owner |
|---|---|
| Quantity rules (sell/restock validity) | `StockItem` |
| Registration, uniqueness, queries, totals | `Warehouse` (Creator + Expert) |
| Low-stock announcements | `StockAlerter` (pure fabrication) |
| Check-then-alert workflow | `StockService` (coordinator) |
| CSV/report formatting | *Deliberately absent* — its own future boundary, not smuggled into any of the above |

## Alternatives rejected

- **Keeping one manager with private helpers** — reasons to change stay
  fused; tests still build the world.
- **Service owning quantities** — coordinator creep; the item is the
  quantity expert.
- **Warehouse sending alerts itself** — collection knowledge fused
  with announcing; the alerter contract keeps both replaceable.

## Honest limits

No persistence, purchasing, or reporting — each arrives as its own
boundary when a requirement earns it, following the same seam analysis.
