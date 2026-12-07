# Reference Solution: Shapes

Complete solution for the [Shapes exercise](../../../../learning-path/00-oop-foundations/03-inheritance-and-polymorphism/exercises/01-shapes.md)
from [Lesson 03 — Inheritance and Polymorphism](../../../../learning-path/00-oop-foundations/03-inheritance-and-polymorphism/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **18 tests passed, 0 failed**, `tsc --noEmit`
clean (this package enables `noImplicitOverride`).

## Files

| Path | What it is |
|---|---|
| `src/shapes.ts` | Abstract `Shape`, `Circle`, `Rectangle`, `Square` |
| `tests/shapes.test.ts` | Formulas, polymorphism totals, validation, counter proofs |

## How each requirement is met

| Requirement | Design |
|---|---|
| Abstract contract | `Shape` declares abstract `area()`/`perimeter()`; direct instantiation is a compile error |
| Dimension invariants | Finite `> 0` checked with `RangeError`, *before* `super()` so failed creations are never counted |
| No outside assignment | Dimensions are `#private` fields behind getters — cast-assignment throws `TypeError` at run time (plain `readonly` would not stop it; a test proved this during authoring and the design was corrected) |
| Square as subtype | `Square extends Rectangle` with only `super(side, side)`; formulas inherited, zero duplication |
| Polymorphic totals | `Shape[]` + `reduce` over `area()` — dispatch per actual object, no type-switch |
| Static counter | Incremented in the base constructor, which runs only after subclass validation passes |

## Alternatives rejected

- **One `Shape` class with a `kind` flag and a switch** — the §1 pain in
  new clothes: every kind edits the center, formulas scatter.
- **Interface-only shapes** — no shared counter/invariants; each class
  re-derives dimension validation.
- **`readonly` dimension fields** — compile-time only; the run-time
  cast test fails against them, which is why `#private` + getter is used.

## Honest limits

A second independent variation (rotation, fill style) would strain the
single hierarchy — the composition conversation of Lesson 04. `Square`
as subtype is safe here because it never violates rectangle behavior;
that substitutability duty is formalized in Stage 3.
