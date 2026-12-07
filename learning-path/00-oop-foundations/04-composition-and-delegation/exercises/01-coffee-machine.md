# Exercise: Coffee Machine

Apply Lesson 04 in a new domain. A complete reference solution is always
provided under [`solutions/`](../../../../solutions/00-oop-foundations/04-composition-and-delegation/01-coffee-machine/README.md)
— compare your design and tests against it.

## Roadmap location

- **Stage / topic:** 0 — OOP Foundations / 04 Composition and Delegation
- **Prerequisites:** [Lesson 04 — Composition and Delegation](../README.md),
  [Lesson 03 — Inheritance and Polymorphism](../../03-inheritance-and-polymorphism/README.md)
- **Reference pages:**
  [TypeScript handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario

A coffee machine brews a cup in three delegated steps: grind the beans,
heat the water, brew. Each step is a replaceable part with its own
contract — a burr grinder today, a blade grinder tomorrow; pour-over
today, espresso tomorrow. The machine itself knows only the sequence
and the input rules.

## Requirements

Design step contracts, default parts, and a composed `CoffeeMachine`
(plus tests) with:

- `BeanGrinder` (`grind(amountGrams) → string`), `WaterBoiler`
  (`heat(amountMl) → temperature`), and `Brewer`
  (`brew(groundBeans, waterMl, temperature) → string`) interfaces;
- default parts: `BurrGrinder`, `StandardBoiler` (93°C),
  `PourOverBrewer` — each validating its own inputs
  (finite, `> 0`; brewer also rejects blank ground beans);
- `CoffeeMachine(grinder, boiler, brewer)` by constructor injection:
  missing parts rejected at construction; parts held privately, never
  exposed for mid-flight swapping;
- `brewCup(waterMl, beanGrams)`: validates both inputs
  (`RangeError`, before delegating to anyone), then delegates in order
  grind → heat → brew, passing each result to the next step;
- swapping any single part (e.g. a test fake brewer) changes only that
  step's contribution to the cup.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- No inheritance hierarchy of machines — parts vary, the coordinator
  stays one class.
- Collaborators must not call back into the machine.

## Your tasks

1. Contracts first: one sentence per part's promise.
2. Default parts with their own guards.
3. `CoffeeMachine`: construction guards, input validation, delegation
   in order.
4. Tests with recording fakes: prove call order and result passing;
   prove invalid input reaches nobody; prove single-part swaps.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Default machine brews the expected cup string end-to-end.
- [ ] Recording fakes prove grind → heat → brew order and result passing.
- [ ] Invalid water/bean amounts throw `RangeError` with zero
      collaborator calls.
- [ ] Swapping only the brewer changes only the cup's brewing style.
- [ ] Missing collaborators are rejected at construction.
- [ ] One part instance can be shared by two machines.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — sequence is the machine's only logic</summary>

`brewCup` = validate inputs → grind → heat → brew → return. If you
find brewing knowledge (temperatures, grind sizes) in the machine,
it belongs in a part.
</details>

<details>
<summary>Hint 2 — recording fakes</summary>

Test-local objects implementing the interfaces, pushing
`"grind:18"` style entries into a shared array, prove delegation
order. Final-output assertions alone cannot.
</details>

<details>
<summary>Hint 3 — validate before delegating</summary>

Like the pipeline: machine-level input checks run first and throw
before any collaborator is touched. Parts still guard their own
inputs for direct callers.
</details>

<details>
<summary>Hint 4 — null at run time</summary>

TypeScript types stop honest mistakes; casts and plain JavaScript do
not. Constructor `== null` guards are the run-time seatbelt.
</details>

## Suggested tests

- Behavior to prove: default brew; delegation order/results; swap-one-part.
- Edge cases: 0/negative/NaN/Infinity water and beans (zero collaborator
  calls); blank ground beans at the brewer; null parts at construction.

## Reflection

- Which sentences were honestly "has-a", and which (if any) misled you
  toward "is-a" at first?
- Where does the machine add value beyond forwarding? Where would pure
  pass-through delegation have been a smell?
- What if a part gains state (a grinder that dulls)? Sharing vs. owning
  parts — what changes in your diagram?

## Reference solution

Always provided: [Coffee Machine reference solution](../../../../solutions/00-oop-foundations/04-composition-and-delegation/01-coffee-machine/README.md)
— `solutions/00-oop-foundations/04-composition-and-delegation/01-coffee-machine/`
with its own `package.json`, `src/coffee-machine.ts`,
`src/default-parts.ts`, and `tests/coffee-machine.test.ts`
(13 tests passing, typecheck clean).
