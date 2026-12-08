# Design Decision 001: Office Device Segregation for Stage 3 Lesson 05

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 3 Lesson 05 (ISP, alone) must teach interface segregation as
client-role contract design: fat-interface symptoms (forced stubs,
unused client surface), role-based cutting, and the evidence test for
when *not* to segregate — runnable, with compile-time honesty provable.
Office devices fit perfectly: partial implementers (print-only) and
full implementers (all-in-one) both exist in the domain.

## Decision

- Four one-method role contracts (`Printable`, `Scannable`, `Faxable`,
  `Copyable`) cut by client job, not by device internals;
- `BasicPrinter` implements `Printable` only — no stub scan/fax/copy
  members exist to surprise clients (asserted in tests);
- `AllInOnePrinter` implements all four roles with per-role validation
  (shared non-blank guard; fax-number shape);
- `PrintingService` depends only on `Printable`, `ScanningService`
  only on `Scannable` — mismatched construction is a compile error.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Fat `OfficeDevice` interface | Forces stubs/throws on partial devices and over-dependence on clients |
| Optional methods (`scan?()`) on one interface | Capability checks leak to every call site; compile-time honesty lost |
| Interface per internal engine instead of per role | Clients coupled to mechanisms, not jobs — segregation cut wrong |

## Consequences

- **Gains:** honest signing both sides; services' surfaces shrink to one
  method; new capabilities arrive as new small contracts touching only
  devices that have them.
- **Costs / limits:** more contracts to name/assemble; over-segregation
  temptation policed by the §2.5 evidence test in future designs.
- **Follow-ups:** DIP (next lesson) formalizes depending inward on
  exactly these small contracts; Stage 5 revisits role interfaces as
  pattern participants.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/office-devices/README.md](../examples/office-devices/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
