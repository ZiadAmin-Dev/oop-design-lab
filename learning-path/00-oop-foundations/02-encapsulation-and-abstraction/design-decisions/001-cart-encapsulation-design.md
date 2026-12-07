# Design Decision 001: Shopping Cart Encapsulation Shape for Lesson 02

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Lesson 01 taught that methods with a `private set` balance can protect a
scalar invariant. Lesson 02 must show the harder case: an object holding a
*collection*, where handing out references silently voids every invariant.
The example must stay small, framework-free, and provable by tests that
attack the encapsulation from outside (casts, mutation of returned data).

## Decision

Use one `ShoppingCart` class in which:

- lines live in a runtime-private `#lines` field, never handed out by
  reference;
- the `lines` getter returns defensive copies (fresh array, fresh line
  objects) typed as `readonly CartLine[]` snapshots;
- `total` and `totalItems` are computed getters — derived values are
  never stored, so they cannot desync from the lines;
- all mutation goes through `addItem`/`removeItem`, which validate
  (non-blank name, finite price ≥ 0, positive whole quantity) and throw
  before mutating, leaving the cart unchanged on rejection;
- adding an existing name at the same price merges quantities; at a
  different price it is rejected rather than silently repriced;
- `summary()` exposes a formatted result as the fully abstract view;
- a static `createdCount` remains only as the Lesson 01 teaching demo.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Public `lines` field | Invariants unenforceable; every caller can corrupt the cart |
| Getter returning the internal array | Leaky abstraction: looks private, hands out the mutable state |
| Stored `total` field updated by methods | Can desync the moment any other path mutates lines; computed is trivially consistent at this scale |
| Internal `Map` from the start | Premature: no size pressure yet; array keeps the lesson focused on hiding, and the interface makes a later swap invisible |

## Consequences

- **Gains:** invariants hold against hostile callers (proven by tests that
  mutate snapshots and attempt assignment); storage can evolve (array →
  `Map`) without caller changes; compile-time `readonly` and run-time `#`
  privacy are both demonstrated, with their different guarantees named.
- **Costs / limits:** copy-on-read costs memory per `lines` access;
  callers cannot edit lines in place by design; the static counter is
  global mutable state to question in review, as before.
- **Follow-ups:** Stage 1 revisits encapsulation in design (Tell Don't Ask,
  Law of Demeter) on top of this; real collections work (Stage 6+) may
  replace copies with immutable structures where profiling justifies it.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/shopping-cart/README.md](../examples/shopping-cart/README.md)
- Previous lesson decision: [../../01-classes-and-objects/design-decisions/001-bank-account-class-design.md](../../01-classes-and-objects/design-decisions/001-bank-account-class-design.md)
