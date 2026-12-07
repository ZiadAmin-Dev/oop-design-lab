# Reference Solution: Parcel Fulfilment

Complete solution for the [Parcel Fulfilment exercise](../../../../learning-path/01-object-oriented-design/05-object-collaboration/exercises/01-parcel-fulfilment.md)
from [Stage 1, Lesson 05 — Object Collaboration](../../../../learning-path/01-object-oriented-design/05-object-collaboration/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **11 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/customer.ts` | Owns name + city; answers `shippingCity()` |
| `src/parcel-order.ts` | Owns reference/status; one-hop `shippingCity()` delegating to its customer |
| `src/delivery-courier.ts` | `DeliveryCourier` contract + `VanCourier` |
| `src/fulfilment-service.ts` | Registry + sequenced delivery (find → city → courier → mark) |
| `tests/parcel-fulfilment.test.ts` | Conversation proofs: recording courier, fail-fast, pending-on-failure |

## How the chain was killed

| Before (chain) | After (one hop) |
|---|---|
| `order.getCustomer().getCity()` | `order.shippingCity()` — order asks its customer |
| `order.setStatus("fulfilled")` | `courier.deliver(...)` succeeds, then `order.markFulfilled()` guards |
| Caller knows customer structure | Caller knows order + courier contracts only |

If `Customer` later holds a structured `Address`, only
`Customer.shippingCity()` changes — every caller keeps working.

## Alternatives rejected

- **Exposing `customer` on the order for navigation** — publishes the
  chain path as API; restructures break all readers.
- **Service reading city fields itself** — Ask-decide-poke (Lesson 04);
  the order/customer boundary stops meaning anything.
- **Marking fulfilled before delivery** — courier failure would leave
  a fulfilled-but-undelivered order; sequence matters (fail-fast).

## Honest limits

Courier is synchronous and receipt-string based; tracking, returns,
and address structure are future collaborators/concepts behind the
same one-hop discipline.
