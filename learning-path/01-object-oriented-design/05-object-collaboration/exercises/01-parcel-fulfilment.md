# Exercise: Parcel Fulfilment

Apply Stage 1 Lesson 05 in a new domain. A complete reference solution
is always provided under
[`solutions/`](../../../../solutions/01-object-oriented-design/05-object-collaboration/01-parcel-fulfilment/README.md)
— compare your message design and tests against it.

## Roadmap location

- **Stage / topic:** 1 — Object-Oriented Design Fundamentals / 05 Object Collaboration
- **Prerequisites:** [Lesson 05 — Object Collaboration](../README.md),
  [Lesson 04 — Encapsulation in Design](../../04-encapsulation-in-design/README.md)
- **Reference pages:**
  [sequence diagram notation](../../../../reference/uml/sequence-diagrams.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — the chain to kill

Fulfilment code currently reads addresses through strangers:

```typescript
// Kills no one today; breaks the day Customer gains a structured
// Address object (city becomes address.city) — every chain caller edits.
const city = order.getCustomer().getCity();
courier.deliver(city, order.getReference());
order.setStatus("fulfilled"); // a setter: no pending-only guard anywhere
```

## Requirements

Design one-hop collaboration (plus tests):

- `Customer(name, city)`: validated; owns its city behind
  `shippingCity()` — callers never need a city *field* path;
- `ParcelOrder(reference, customer)`: pending at birth; exposes
  `shippingCity()` by asking its customer (one internal hop);
  `markFulfilled()` pending-only, terminal;
- `DeliveryCourier` contract (`deliver(city, reference)`) with a
  `VanCourier` default (blank city/reference rejected);
- `FulfilmentService`: Creator registry (duplicate references
  rejected); `deliverOrder(reference, courier)` sequences
  find → ask shipping city → delegate delivery → mark fulfilled,
  failing fast with **zero courier calls** for unknown/fulfilled orders
  or a null courier, and leaving the order pending if the courier throws.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- No order method may hand callers the customer for navigation
  (no `getCustomer()` chain-maker); no status setters.
- Courier is a contract: fakes must slot in without service edits.

## Your tasks

1. Draw the conversation first (who tells whom, in what order).
2. `Customer` + `ParcelOrder` with the one-hop `shippingCity()`.
3. `VanCourier` with its own input guards.
4. `FulfilmentService` sequencing incl. fail-fast paths.
5. Recording-fake courier tests: exact arguments, exact call counts.
6. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Callers obtain the city only via `order.shippingCity()` (one hop).
- [ ] Pending → fulfilled guarded; double-fulfil refused by the order.
- [ ] Unknown/fulfilled/null-courier deliveries never reach the courier.
- [ ] Courier failure leaves the order pending (retryable).
- [ ] Duplicate references rejected at registration.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — the middle object absorbs the chain</summary>

`ParcelOrder.shippingCity()` asks its customer. Service code then
reads: find → shippingCity → deliver → markFulfilled. No chains.
</details>

<details>
<summary>Hint 2 — sequence guards before delegation</summary>

Find first, courier-null check, already-fulfilled check — all before
`courier.deliver(...)`. Order of checks is the fail-fast design.
</details>

<details>
<summary>Hint 3 — mark only after success</summary>

Call `courier.deliver` first, `order.markFulfilled()` second. A
throwing courier therefore leaves the order pending for retry.
</details>

<details>
<summary>Hint 4 — fakes prove the conversation</summary>

A literal courier recording `(city, reference)` pairs proves both
the message content and the zero-call failure paths.
</details>

## Suggested tests

- Behavior to prove: happy-path sequence + receipt; city delegation.
- Edge cases: unknown reference, double delivery, throwing courier,
  blank courier inputs, duplicate registration.

## Reflection

- Which hop in your sequence diagram would break first if `Customer`
  gained a structured `Address`? Why is `shippingCity()` insulated?
- Where does your service still reach one level deep legitimately
  (findByReference) — and why is that not a Demeter violation here?
- What new message would a *returns* flow need, and who owns it?

## Reference solution

Always provided: [Parcel Fulfilment reference solution](../../../../solutions/01-object-oriented-design/05-object-collaboration/01-parcel-fulfilment/README.md)
— `solutions/01-object-oriented-design/05-object-collaboration/01-parcel-fulfilment/`
with its own `package.json`, `src/customer.ts`, `src/parcel-order.ts`,
`src/delivery-courier.ts`, `src/fulfilment-service.ts`, and
`tests/parcel-fulfilment.test.ts` (11 tests passing, typecheck clean).
