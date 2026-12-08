# Design Decision 001: Alarm DIP Graph for Stage 3 Lesson 06

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 3 Lesson 06 (DIP, alone) must formalize what Stage 2 Lesson 04
introduced as dependency graphs: high-level policy must not depend on
low-level details; both depend on abstractions owned by the policy.
An alarm system is the smallest honest stage: one stable policy
(sense → activate on smoke) over genuinely volatile hardware choices.

## Decision

- `AlarmSystem` (policy) declares and owns both contracts it needs —
  `SmokeSensor.smokeDetected()` and `AlarmDevice.activate()` — in its
  own file, with constructor injection and null guards;
- details depend inward: `Siren`/`StrobeLight` implement `AlarmDevice`,
  `ManualSmokeSensor` implements `SmokeSensor`, differing freely
  behind their promises (idempotent vs. counting activation);
- the policy sequences fail-fast (no smoke ⇒ device untouched) and
  references no concrete class, file, or vendor type;
- assembly (tests/demos) is the only place concretes are chosen.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Concrete wiring inside the policy (§1) | Hardware changes edit policy; tests drag mechanisms; transitive surface hidden |
| Provider-owned device interfaces | Contracts shaped by today's mechanism; policy re-couples per device |
| Global device registry/locator | Dependencies hidden, not loosened; graph becomes fiction |

## Consequences

- **Gains:** hardware/fake swaps are assembly-only; policy tests run on
  literal fakes; change radius stops at two one-method contracts.
- **Costs / limits:** contract ownership discipline required (policy
  must resist reaching for detail-only members via casts); polling
  model only — event-driven sensing would invert initiation by design.
- **Follow-ups:** Stage 4 formalizes injection/assembly (containers,
  Composition Root) for graphs like this; Stage 9 places policy vs.
  detail in layers/ports-and-adapters.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/alarm-system/README.md](../examples/alarm-system/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
