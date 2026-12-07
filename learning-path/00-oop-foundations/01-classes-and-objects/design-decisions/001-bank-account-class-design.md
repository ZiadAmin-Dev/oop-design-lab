# Design Decision 001: Bank Account Class Shape for Lesson 01

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Lesson 01 must teach class vs. object, state, behavior, identity, lifetime,
mutability, instance vs. static members, and creation/initialization with one
small, runnable example. The motivating pain (§1 of the lesson) is loose
variables and free functions: money rules live nowhere, and accounts are easy
to mix up. The example must stay framework-free and beginner-readable, and
every behavior claim in the lesson must be backed by a test that was run.

The worked-example language for this lesson is TypeScript, with Vitest for
tests and strict compiler settings (`tsc --noEmit` clean).

## Decision

Use one mutable `BankAccount` class in which:

- `accountNumber` (exactly 6 digits) and `ownerName` are `readonly` identity /
  descriptive members, assigned only by the constructor;
- the balance is a runtime-private `#balance` field exposed through a
  getter only (no setter), changed solely by `deposit` and `withdraw`, which
  reject non-finite or non-positive amounts (`RangeError`) and (for
  `withdraw`) amounts above the balance, leaving the balance unchanged on
  failure;
- the constructor validates all inputs before assigning anything — including
  `Number.isFinite` checks, because comparisons such as `NaN < 0` are `false`
  and would otherwise let invalid numbers through;
- a static `createdCount` exists **only** as a teaching demo of shared class
  state, is incremented only after successful validation, and is flagged in
  code and lesson text as questionable real-world design;
- each lab stays independent: its own `package.json`, `src/`, and `tests/`,
  with no shared workspace or root project.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Loose variables + free functions | It *is* the problem being taught; rules scatter and validity is unenforceable |
| Public mutable `balance` field | Any caller can assign a negative or `NaN` balance; the class becomes a data bag |
| TypeScript `private` keyword instead of `#balance` | `private` is erased at compile time and guards nothing at run time; `#balance` makes the lesson's "only through methods" rule literally true while running |
| Fully immutable account snapshot object | Wrong tool for a living account; its proper home is value objects in Stage 6 |
| Static account registry that enforces unique numbers | Real need, wrong lesson: it needs lifetime/collection design beyond Lesson 01 scope |

## Consequences

- **Gains:** invalid balances cannot be assigned from outside (the compiler
  guards `readonly` identity; the runtime guards `#balance`); per-object
  state independence, alias identity, and the no-setter rule are directly
  testable; the static counter makes shared-state costs (order-dependent
  expectations) visible in passing tests; `NaN` handling is proven, not assumed.
- **Costs / limits:** duplicate account numbers are possible (no registry);
  legitimate changes beyond deposit/withdraw need new methods; `createdCount`
  is global mutable state that must be removed or justified before any real use.
- **Follow-ups:** Lesson 02 (encapsulation and abstraction) deepens the
  public-interface thinking started here, including compile-time vs. run-time
  privacy; Stage 6 revisits identity, uniqueness, and repositories; the
  static-counter question is revisited whenever global state appears in
  later labs.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/bank-account/README.md](../examples/bank-account/README.md)
