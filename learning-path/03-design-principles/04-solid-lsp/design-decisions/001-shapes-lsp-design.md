# Design Decision 001: Shapes LSP Design for Stage 3 Lesson 04

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 3 Lesson 04 (LSP, alone) must teach behavioral subtyping as four
checkable promises — preconditions, postconditions, invariants,
history — with the mutable Square/Rectangle trap as the canonical
violation and a lawful redesign as the runnable counterpoint.
Immutability is the cleanest laboratory: it removes the mutation
sequences through which violations operate, making honest widening
(square → rectangle on resize) both necessary and testable.

## Decision

- `Shape` abstract contract: `area()`/`perimeter()` finite `>= 0` for
  valid state, repeatable until resized; shared positive-dimension
  guard refused identically by every kind;
- `RectangleShape` immutable (`#width/#height`, getters only);
  `withWidth`/`withHeight` return new rectangles;
- `SquareShape extends RectangleShape` lawfully: constructor fixes
  equal sides; resizes override to return honestly-widened
  `RectangleShape` — never a lying square, never a refusal;
- `CircleShape` joins via the same `Shape` contract independently;
- `Canvas` consumes only `Shape` references (totals/largest),
  kind-blind by construction.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Mutable rectangle + square setters syncing both fields | The trap: invariant/history/postcondition violations through base references (§1) |
| Square setters throwing on independent resize | Strengthened precondition — base-legal calls refused; different gate, same failure |
| Square and rectangle as unrelated siblings only | Honest fallback, but discards a lawful subtype the immutable design earns |

## Consequences

- **Gains:** substitutability is executable (contract loop over base
  refs); the trap and its repair are both concrete; widening makes
  type truth dynamic instead of aspirational.
- **Costs / limits:** allocation per resize; mutable-shape domains must
  re-argue §2.4 redesigns; `describe()` uses constructor names
  (diagnostic aid, not contract).
- **Follow-ups:** ISP (next lesson) shrinks contracts so these promises
  stay keepable per client; Stage 6 revisits rich-domain invariants.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/shapes/README.md](../examples/shapes/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
