# Exercise: Rental Vehicles

Apply Stage 2 Lesson 03 in a new domain. A complete reference solution
is always provided under
[`solutions/`](../../../../solutions/02-relationships-and-dependencies/03-inheritance-design/01-rental-vehicles/README.md)
— compare your hierarchy and tests against it.

## Roadmap location

- **Stage / topic:** 2 — Relationships & Dependencies / 03 Inheritance Design
- **Prerequisites:** [Lesson 03 — Inheritance Design](../README.md),
  [Stage 0 Lesson 05 — Polymorphism](../../../00-oop-foundations/05-polymorphism/README.md)
- **Reference pages:**
  [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — one contract, three kinds

A rental shop prices by the day. Bicycles are flat-rate cheap, cars
mid-range flat, vans charge a base plus cargo weight. Every vehicle
shares a plate identity, and every quote must obey one promise:
*whole days > 0 in, finite price ≥ 0 out — repeatably.*

## Requirements

Design the hierarchy and a kind-blind fleet (plus tests):

- abstract `RentalVehicle(plate)`: base validates non-blank plate;
  shared `requireValidDays` guard (whole `> 0`); abstract
  `dailyPrice(days)` and `vehicleKind()`;
- `Bicycle(plate)` — flat 15/day; `Car(plate)` — flat 50/day;
- `Van(plate, cargoKg)` — `(80 + 0.5 × cargoKg) × days`, cargo
  validated finite `> 0` **before** `super()`;
- `Fleet`: register (duplicate plates rejected), `findByPlate`,
  `quoteFleet(days)` cheapest-first through base references,
  `totalQuotes(days)` — no kind branches anywhere in fleet code.

## Constraints

- TypeScript strict with `noImplicitOverride`, Vitest behavior sentences,
  one independent package.
- One hierarchy level; plates/kind rates never assignable from outside.
- Invalid days refused identically by every kind (shared guard).

## Your tasks

1. Write the base contract's four LSP promises as test sentences first.
2. Base + bicycle/car; predict prices for 2–3 days.
3. Van with pre-super cargo validation and its own formula.
4. Fleet quoting sorted through base references; duplicate-plate test.
5. Violation drill: on paper, invent a vehicle whose `dailyPrice`
   throws at 1 day — which promise dies? (Do not ship it.)
6. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] All three kinds price correctly through `RentalVehicle` references.
- [ ] Invalid days refused identically by every kind, state unchanged.
- [ ] Blank plates rejected by the base in every subclass.
- [ ] Fleet quotes sorted cheapest-first with zero kind branches.
- [ ] Duplicate plates / null vehicles refused at registration.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — shared guard as protected static</summary>

One `requireValidDays` helper in the base, called by every
`dailyPrice` — precondition discipline inherited, not re-typed ×3.
</details>

<details>
<summary>Hint 2 — validate cargo before super()</summary>

Van's own field validates in statements before `super(plate)` runs —
failed creations construct nothing and count nothing.
</details>

<details>
<summary>Hint 3 — quotes are queries</summary>

`dailyPrice(3)` twice must return the same number. If your pricing
mutates (discount counters!), the history promise is broken.
</details>

<details>
<summary>Hint 4 — fleet knows the base only</summary>

`quoteFleet` maps `dailyPrice` over `RentalVehicle[]` and sorts.
Any `instanceof` in fleet code means the hierarchy missed a behavior.
</details>

## Suggested tests

- Behavior to prove: each kind's formula; sorted fleet quotes; totals.
- Edge cases: days 0/−1/1.5/NaN per kind, blank plates, invalid cargo,
  duplicate plates, quote determinism (same days → same price).

## Reflection

- Which LSP promise did your first draft most nearly break?
- Where is your base's protected surface, and what is its calling contract?
- What second axis (insurance add-ons? seasonal pricing?) would push
  you from hierarchy to composition — name it before building it.

## Reference solution

Always provided: [Rental Vehicles reference solution](../../../../solutions/02-relationships-and-dependencies/03-inheritance-design/01-rental-vehicles/README.md)
— `solutions/02-relationships-and-dependencies/03-inheritance-design/01-rental-vehicles/`
with its own `package.json`, `src/vehicle.ts`, `src/fleet.ts`, and
`tests/rental-vehicles.test.ts` (12 tests passing, typecheck clean).
