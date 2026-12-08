# Example: Shapes — LSP

A small, self-contained lab for
[Stage 3, Lesson 04 — LSP](../../README.md). Immutable shapes where
`SquareShape` lawfully subtypes `RectangleShape` — and the mutable
trap from the lesson is shown in prose, deliberately not shipped.

## Run it

From this folder (`examples/shapes/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **10 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`; `noImplicitOverride` enabled).
Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/shape.ts` | Abstract contract: area/perimeter promises + shared dimension guard |
| `src/rectangle-shape.ts` | Immutable rectangle (resize-by-return) + lawful `SquareShape` widening |
| `src/circle-shape.ts` | Independent subtype: radius rules of its own |
| `src/canvas.ts` | Kind-blind consumer over `Shape[]` |
| `tests/shapes-lsp.test.ts` | Contract loop, honest-widening, and canvas proofs |

## What to notice, idea by idea

1. **Immutability removes the trap** — no setter sequences exist for a
   square to betray; resizes return new objects.
2. **Honest widening** — `SquareShape.withWidth(6)` returns a
   `RectangleShape` (asserted *not* a square), original untouched.
3. **Contract loop** — one assertion set over all subtypes through
   `Shape` references: finite, ≥ 0, repeatable.
4. **Uniform preconditions** — every kind refuses invalid dimensions
   via the same base guard.

## Try this before reading the tests

Predict, then run:

1. `stretch`-style sequence on a square via `withWidth(6)` then
   `withHeight(4)` on the result — areas? Types at each step?
2. Repeated `area()` calls mid-sequence — drift?
3. Canvas largest among 4×5, 4×4 square, r=2 circle — winner?
4. Where would a mutable `setWidth` break which gate first?

## Honest limits of this lab

- The mutable Square/Rectangle trap of §1 lives in lesson prose only —
  deliberately not compiled into `src/` as a pattern to copy.
- Shapes are immutable values; mutable-shape domains need the §2.4
  redesign conversation (siblings/composition), named in the lesson.
- No rendering/persistence — contract behavior is the subject.
