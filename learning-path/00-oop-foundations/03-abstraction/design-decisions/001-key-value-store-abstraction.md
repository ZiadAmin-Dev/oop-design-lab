# Design Decision 001: Key-Value Store Abstraction for Lesson 03

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Lesson 02 (Encapsulation, alone) hid state behind behavior. Lesson 03
(Abstraction, alone) must teach the other half of hiding: a simple
public contract with mechanism behind it, swappable implementations,
and leaky-abstraction symptoms — runnable, with a caller that provably
cannot tell implementations apart. A key-value store fits beginners
perfectly: one domain question ("remember this string under this name")
with genuinely different mechanisms (hash map vs. linear array) whose
observable behavior can be made identical and tested with one shared
contract suite.

## Decision

- Publish one contract, `KeyValueStore` (`set/get/delete/has`), as an
  interface (capability-only sharing; no state or workflow to inherit);
- hide each mechanism inside its implementation: `MapKeyValueStore`
  backed by a `Map`, `ArrayKeyValueStore` backed by a plain array —
  each `#private`, each guarding blank keys and non-string values;
- define the contract's observable rules precisely so both
  implementations are interchangeable: keys trimmed and non-blank,
  set overwrites, missing get is `undefined`, delete reports presence;
- `Settings` depends only on the contract (null-guarded injection),
  proving caller independence with a fake store in tests.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Callers work on a concrete `Map` directly | Storage mechanism leaks everywhere; swapping implementations rewrites callers |
| Callers switch on a store-kind flag | Internal kind branches at every use site; mechanism knowledge still leaks |
| Abstract base class for stores | Nothing shared but the promise — a hierarchy would force unrelated storage kinds into a family |

## Consequences

- **Gains:** implementations run through one identical contract test
  suite; a future file/database store plugs in without caller edits;
  fakes substitute freely in tests; the Map-vs-array choice becomes a
  localized performance decision.
- **Costs / limits:** contract design is load-bearing (a leaky contract
  exposing iteration order or raw entries would poison swaps);
  array implementation is deliberately O(n) — honesty about cost
  differences behind equal behavior.
- **Follow-ups:** Lesson 04 (Inheritance) builds subtype relationships
  on such contracts; Lesson 05 (Composition) assembles wholes from
  contract-typed parts; Stage 1 formalizes contract/boundary design.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/key-value-store/README.md](../examples/key-value-store/README.md)
- Previous lesson: [../../02-encapsulation/README.md](../../02-encapsulation/README.md)
