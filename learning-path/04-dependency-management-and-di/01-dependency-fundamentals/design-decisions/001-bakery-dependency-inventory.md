# Design Decision 001: Bakery Dependency Inventory for Stage 4 Lesson 01

- Status: Accepted (for this learning lab)
- Date: 2026-12-08
- Supersedes: none

## Context

Stage 4 Lesson 01 must build the *fundamentals* of dependency management
before Lesson 02 formalizes injection: what a dependency is, its two
faces (compile-time knowledge vs runtime instance), and the three-way
classification (business / infrastructure / external). Stage 2 Lesson
04 already taught graph reading; this lesson adds inventory and
classification. A bakery counter is the smallest honest stage: one
business policy over four differently-classified dependencies.

## Decision

- `OrderDesk` (business policy) depends on four visible contracts,
  each classified at the boundary: `StockLedger` (business knowledge;
  in-memory impl is infrastructure), `Clock` (external ambient time),
  `PaymentGateway` (external vendor), `ReceiptPrinter`
  (infrastructure device).
- Time enters in exactly one place (`SystemClock`); the desk never
  calls `new Date()` itself — ambient dependencies are inventoried,
  not ambiently scattered.
- Sequencing refuses before side effects: closed/sold-out decide
  before charging; a declined charge reserves nothing and prints
  nothing.
- Assembly is manual wiring with deterministic stand-ins
  (`FixedClock`, demo gateway/printer) — no container yet (Lesson 02).

## Alternatives considered

| Option | Why not chosen |
|---|---|
| `new` everything inside `OrderDesk`, `new Date()` inline | Dependencies hidden, unclassifiable, untestable; tomorrow's database/vendor edits reopen policy |
| One god counter with vendor SDK + DB + printer code inline | Every classified change lands in the business file; no contract edges to rewire |
| DI container from Lesson 01 | Mechanism before vocabulary: learners must name/classify dependencies before automating their wiring (Lesson 02) |

## Consequences

- **Gains:** every dependency is visible, classified, and swappable at
  assembly; time and payment were faked in tests without touching the
  policy; refusal sequencing is provable.
- **Costs / limits:** four small contracts to maintain; charge-then-
  reserve is not atomic (real systems need a transaction concern
  behind the ledger contract — out of scope here).
- **Follow-ups:** Stage 4 Lesson 02 formalizes injection forms and
  the Composition Root for exactly this graph; Lesson 04 places these
  dependency kinds at backend boundaries.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/bakery-orders/README.md](../examples/bakery-orders/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
