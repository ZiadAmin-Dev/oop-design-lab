# Exercise: Flower Deliveries

Apply Stage 4 Lesson 01 (Dependency Fundamentals) in a new domain. A
complete reference solution is always provided under
[`solutions/`](../../../../solutions/04-dependency-management-and-di/01-dependency-fundamentals/01-flower-deliveries/README.md)
— compare your dependency inventory and tests against it.

## Roadmap location

- **Stage / topic:** 4 — Dependency Management & DI / 01 Dependency Fundamentals
- **Prerequisites:** [Lesson 01 — Dependency Fundamentals](../README.md),
  Stage 2 Lesson 04 (dependency graphs), Stage 3 Lesson 06 (DIP)
- **Reference pages:**
  [glossary](../../../../docs/glossary/glossary.md),
  [TypeScript quick reference](../../../../reference/typescript-quick-reference.md)

## Scenario — a desk that hides its dependencies

A flower shop dispatches deliveries with one van. The first version
constructs its van-roster object, traffic lookup, fuel-card client,
and label printer inside the dispatch class; the traffic check calls
a vendor SDK directly; “today's fuel balance” is read from an
environment variable deep inside a helper. Nobody can list what the
dispatch policy depends on — so nobody can say what breaks when the
fuel-card vendor changes its SDK, or why tests need the real traffic
feed.

## Requirements

Inventory first, then rebuild (plus tests):

- Draw the dependency inventory: every direct dependency of the desk,
  its **compile-time** face (contract) and **runtime** face
  (implementation), classified business / infrastructure / external;
- `VanRoster` contract (`vanAvailable()` / `markVanUsed()`) +
  in-memory impl — a business/internal resource whose impl is
  infrastructure;
- `TrafficFeed` contract (`trafficClear()`) + fixed teaching impl —
  external information service;
- `FuelCard` contract (`payFuel(cents)`) + recording impl that can
  decline once — external vendor;
- `LabelPrinter` contract + memory impl — infrastructure device;
- `DeliveryDesk(van, traffic, fuelCard, printer, centsPerKm = 40)`:
  `placeDelivery(address, distanceKm)` refuses (no van / heavy
  traffic) *before* paying fuel or printing; declined fuel leaves
  the van unused and prints nothing.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- The desk must not construct its collaborators or read environment
  variables / ambient state.
- No DI container (Lesson 02 formalizes wiring) — manual assembly.
- Values (address strings, km, cents) are not dependencies — if you
  draw an arrow to one, rethink (§2.1).

## Your tasks

1. Dependency inventory table *before* code: node, direct/indirect,
   compile-time face, runtime face, classification, volatility.
2. Contracts + stand-ins; desk sequences refusals before side effects.
3. Prove with fakes: happy path, no-van, heavy-traffic, declined fuel.
4. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Inventory classifies all four dependencies with both faces named.
- [ ] Happy path pays fuel, marks van used, prints exactly one label.
- [ ] No-van and heavy-traffic refusals touch no collaborator state.
- [ ] Declined fuel leaves van available and printer silent.
- [ ] Invalid address/distance/rate rejected; null collaborators rejected.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — classify the boundary, not the implementation</summary>

“Van availability” is the business concept; the roster object holding
it is infrastructure. Draw the dotted implementation arrow separately
(§2.4, Diagram 03).
</details>

<details>
<summary>Hint 2 — two faces on every arrow</summary>

For each arrow write `knows: FuelCard` / `runs-on: RecordingFuelCard`.
If knows == a concrete class, the compile-time face leaked.
</details>

<details>
<summary>Hint 3 — refusals first, effects last</summary>

Check van and traffic before `payFuel`; mark-used and print only
after payment succeeds — a decline must leave zero traces.
</details>

<details>
<summary>Hint 4 — hunt the ambient</summary>

Search your draft for `new`, `Date`, `random`, environment reads.
Each hit is a hidden dependency to inventory or eliminate.
</details>

## Suggested tests

- Behavior to prove: dispatch sequencing under each refusal.
- Edge cases: blank address, km 0/non-integer, rate 0, double dispatch
  with one van, decline-then-retry recovery.

## Reflection

- Which dependency would hurt most if its vendor vanished tomorrow?
  Does your graph put it at the edge? Should the policy know less?
- A database-backed dispatch board replaces the van roster: which
  arrows/faces change? Which classification stays business?
- Where did an indirect dependency surprise you (stand-in → driver/
  SDK)? How deep does your desk's transitive graph reach?

## Reference solution

Always provided: [Flower Deliveries reference solution](../../../../solutions/04-dependency-management-and-di/01-dependency-fundamentals/01-flower-deliveries/README.md)
— `solutions/04-dependency-management-and-di/01-dependency-fundamentals/01-flower-deliveries/`
with its own `package.json`, `src/`, and `tests/flower-deliveries.test.ts`
(8 tests passing, typecheck clean).
