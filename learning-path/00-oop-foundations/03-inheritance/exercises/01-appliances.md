# Exercise: Appliances

Apply Lesson 03 (Inheritance) in a new domain. A complete reference
solution is always provided under
[`solutions/`](../../../../solutions/00-oop-foundations/03-inheritance/01-appliances/README.md)
— compare your hierarchy and tests against it.

## Roadmap location

- **Stage / topic:** 0 — OOP Foundations / 03 Inheritance
- **Prerequisites:** [Lesson 03 — Inheritance](../README.md)
- **Reference pages:**
  [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario

A repair shop registers appliances by serial number. Every appliance is
either a washing machine (with a load capacity in kg) or a refrigerator
(with a set temperature). Every diagnostic report starts with the shared
base text — category plus serial — and adds the kind-specific line.
Serial numbers are never blank, and failed registrations must not exist.

## Requirements

Design an abstract `Appliance` base and subclasses (plus tests) with:

- `Appliance` is abstract: protected constructor validating a non-blank
  serial number and its fixed category label, a shared static creation
  counter, a protected `describeBase()` helper, and an abstract
  `diagnosticReport()`;
- `WashingMachine(serialNumber, capacityKg)` and
  `Refrigerator(serialNumber, temperatureC)`: each validates its own
  field *before* `super(...)` — capacity finite `> 0`; temperature
  finite between −30 and 10 (`RangeError`);
- each subclass overrides `diagnosticReport()` using the inherited
  base text plus its own line — no copied serial/category logic;
- serial numbers (and subclass fields) cannot be assigned from outside
  after construction, including via a cast at run time;
- the static counter counts only successful creations across all
  subclasses (validation failures — subclass or base — never count).

## Constraints

- TypeScript strict with `noImplicitOverride`, Vitest behavior sentences,
  one independent package (`src/`, `tests/`).
- One hierarchy level only; no polymorphic list processing required
  here (that is Lesson 04's exercise territory — though a base-typed
  array in a test is a fine preview).
- Subclasses fix their category through `super(...)`; callers never
  pass a category string.

## Your tasks

1. Base first: abstract class, protected constructor guards, counter,
   protected helper, abstract report method.
2. `WashingMachine`: pre-super capacity validation, `super(...)` with
   fixed category, `#private` field + getter, one override.
3. `Refrigerator`: same shape, temperature range −30..10.
4. Tests: reports, every validation rejection, no-setter attack,
   counter success/failure counting.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] `Appliance` cannot be instantiated directly (compile-time proof).
- [ ] Blank serials rejected by the base for both subclasses.
- [ ] Invalid capacity/temperature rejected *before* counting.
- [ ] Reports start with the shared base text and add only the kind line.
- [ ] Serial/fields cannot be assigned from outside at run time.
- [ ] Counter increments only on successful creation, across subclasses.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — validate before super()</summary>

Subclass constructors may run validation statements before `super()`
as long as they do not touch `this`. That ordering is what keeps
failed creations out of the counter.
</details>

<details>
<summary>Hint 2 — protected helper, public report</summary>

`describeBase()` is `protected` (family surface); `diagnosticReport()`
is the public abstract contract each subclass fulfills.
</details>

<details>
<summary>Hint 3 — run-time readonly</summary>

Use `#private` fields + getters for serial/capacity/temperature:
plain `readonly` fields can still be assigned via a cast at run time.
</details>

<details>
<summary>Hint 4 — count last</summary>

Increment the shared counter at the *end* of the base constructor,
after its own guards pass. Subclass pre-validation runs even earlier.
</details>

## Suggested tests

- Behavior to prove: both reports; base-text reuse.
- Edge cases: blank serial (both kinds), capacity 0/negative/NaN,
  temperature −31/11/NaN, cast-assignment attacks, counter after failures.

## Reflection

- What did inheritance genuinely save you from duplicating here?
- Which field could a subclass *not* legitimately specialize, and why
  does the base rightly refuse?
- What second variation axis (power source? warranty plan?) would
  strain this hierarchy — preview of Lesson 05's composition answer.

## Reference solution

Always provided: [Appliances reference solution](../../../../solutions/00-oop-foundations/03-inheritance/01-appliances/README.md)
— `solutions/00-oop-foundations/03-inheritance/01-appliances/`
with its own `package.json`, `src/appliances.ts`, and
`tests/appliances.test.ts` (14 tests passing, typecheck clean).
