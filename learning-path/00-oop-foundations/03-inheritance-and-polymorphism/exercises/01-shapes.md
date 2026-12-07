# Exercise: Shapes

Apply Lesson 03 in a new domain. A complete reference solution is always
provided under [`solutions/`](../../../../solutions/00-oop-foundations/03-inheritance-and-polymorphism/01-shapes/README.md)
— compare your design and tests against it.

## Roadmap location

- **Stage / topic:** 0 — OOP Foundations / 03 Inheritance and Polymorphism
- **Prerequisites:** [Lesson 03 — Inheritance and Polymorphism](../README.md)
- **Reference pages:**
  [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario

A drawing tool computes areas and perimeters for many shape kinds. Closed
formulas differ per shape, but the contract is one: *every shape can
report its area and perimeter, and every dimension is a finite number
greater than zero.* Callers must be able to total the area of a mixed
list of shapes without asking which kind each one is.

## Requirements

Design an abstract `Shape` base and subclasses (plus tests) with:

- `Shape` is abstract: it exposes the shared creation counter (static)
  and declares abstract `area()` and `perimeter()` — it cannot be
  instantiated directly;
- `Circle(radius)` and `Rectangle(width, height)`: every dimension is
  validated as finite and `> 0` (`RangeError` otherwise), and dimensions
  cannot be assigned from outside after construction;
- `Square(side)`: a behavioral subtype of `Rectangle` reusing its
  behavior (a square *is a* rectangle with equal sides) — no copied
  formulas;
- polymorphic use: a `Shape[]` mixing all three kinds totals areas and
  perimeters correctly through base-type references;
- failed creations (invalid dimensions) are not counted by the static
  counter — validation happens before the base constructor runs.

## Constraints

- TypeScript strict mode with `noImplicitOverride`, Vitest behavior
  sentences, one independent package (`src/`, `tests/`).
- No `if (instanceof ...)` chains in production code to compute areas —
  dispatch must do the work. (`instanceof` is welcome in *tests* to
  prove subtyping.)
- No stored area/perimeter fields that can desync from dimensions.

## Your tasks

1. Abstract base first: counter + abstract methods. Predict what
   `new Shape()` does at compile time.
2. `Circle` and `Rectangle` with dimension guards before `super()`,
   using `#private` fields + getters for dimensions.
3. `Square extends Rectangle` — write only its constructor; predict its
   area/perimeter before running.
4. Polymorphism test: mixed `Shape[]`, total area via `reduce`.
5. Static counter tests: successful creations across subclasses count;
   a rejected dimension does not.

## Acceptance criteria

- [ ] `Shape` cannot be instantiated; subclasses must implement both
      abstract methods (compile-time proof via `tsc`).
- [ ] Circle/rectangle/square area and perimeter formulas are correct
      through base-type references.
- [ ] Zero, negative, `NaN`, and infinite dimensions throw `RangeError`.
- [ ] Dimensions are read-only from outside, including via a cast
      assignment attempt at run time (`TypeError`).
- [ ] `Square` passes `instanceof Rectangle` and reuses its behavior.
- [ ] Static counter counts successes across subclasses only.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — validate before super()</summary>

A derived constructor may run statements before `super()` as long as it
does not touch `this`. Validate dimensions first, then `super()` —
the base counter increments only for creations that survived validation.
</details>

<details>
<summary>Hint 2 — run-time readonly</summary>

`readonly` fields can still be assigned via a cast at run time. Use
`#private` fields with getters when "no outside assignment" must hold
while running, not only while compiling (Lesson 02).
</details>

<details>
<summary>Hint 3 — Square is free</summary>

`Square` needs only `super(side, side)`. If you find yourself copying
area/perimeter formulas, the subtype relationship is being wasted.
</details>

<details>
<summary>Hint 4 — totals</summary>

`shapes.reduce((sum, shape) => sum + shape.area(), 0)` — the loop body
never asks which kind it is holding. That absence is the point.
</details>

## Suggested tests

- Behavior to prove: each formula; mixed-list totals; square-as-rectangle.
- Edge cases: 0, negative, `NaN`, infinite dimensions for every kind;
  cast-assignment attack on a dimension; failed-creation counter.

## Reflection

- Where did polymorphism replace a type-switch in your design?
- Is `Square extends Rectangle` a *behavioral* subtype here? What
  rectangle behavior could a square ever violate?
- What second independent variation (filled/outlined? rotated?) would
  strain this hierarchy — and what would composition offer instead?

## Reference solution

Always provided: [Shapes reference solution](../../../../solutions/00-oop-foundations/03-inheritance-and-polymorphism/01-shapes/README.md)
— `solutions/00-oop-foundations/03-inheritance-and-polymorphism/01-shapes/`
with its own `package.json`, `src/shapes.ts`, and `tests/shapes.test.ts`
(18 tests passing, typecheck clean).
