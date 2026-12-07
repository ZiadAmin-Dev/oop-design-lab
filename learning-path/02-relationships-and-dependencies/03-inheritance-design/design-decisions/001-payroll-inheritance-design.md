# Design Decision 001: Payroll Hierarchy for Stage 2 Lesson 03

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 2 Lesson 03 must teach inheritance *design*: specialization,
behavioral subtyping/LSP, fragile base classes, deep hierarchies, and
the inheritance-vs-composition boundary — runnable, with substitutability
executable as tests. Employee pay kinds fit: one shared identity
contract, three genuinely different pay rules, and a natural consumer
(payroll) that must stay kind-blind.

## Decision

- Abstract `Employee` base owns identity validation (id/name) once and
  publishes the pay promise: `monthlyPay()` is finite `>= 0` for valid
  state and repeatable until state changes; plus one shared protected
  numeric guard;
- three one-level specializations own only their arithmetic and their
  recordable state (`SalariedEmployee` fixed; `HourlyEmployee` rate ×
  hours; `CommissionedEmployee` base + % of sales), each validating
  own-input before `super()`;
- `PayrollService` depends only on the base type (defensively copied
  roster), dispatching `monthlyPay()` per actual object;
- no constructor calls overridable methods; no level-2 subclasses.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Flag-and-fields god employee | Kinds fused; every rule change edits the center; irrelevant fields per kind |
| PayPolicy composition from the start | Sound later (second axis), premature now: kind *is* the specialization axis and identity is shared |
| Three unrelated classes | Identity validation, contract, and payroll loop duplicated ×3 |

## Consequences

- **Gains:** substitutability is test-asserted (finite/non-negative/
  repeatable through base refs); new kinds plug in by subclassing;
  base changes have a known, small ripple surface.
- **Costs / limits:** subclasses coupled to the protected surface
  (fragile-base vigilance required); a second axis (tax treatment)
  will force the composition redesign named in the lesson.
- **Follow-ups:** Lesson 04 (Dependency Design) maps the dependency
  directions this hierarchy creates; Stage 3 formalizes LSP/OCP/DIP.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/payroll/README.md](../examples/payroll/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
