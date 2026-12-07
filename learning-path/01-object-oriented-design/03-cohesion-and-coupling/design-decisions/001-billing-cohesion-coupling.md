# Design Decision 001: Billing Cohesion/Coupling Split for Stage 1 Lesson 03

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 1 Lesson 03 must teach cohesion (belonging-together inside a class)
and coupling (dependence between classes) measurably — reasons to change,
ripple effects, and trade-offs — with a runnable example. Billing fits:
tax law, receipt layout, and delivery channel are three genuinely
independent change axes that a god `InvoiceManager` fuses, while invoice
lines/subtotal form one cohesive domain core.

## Decision

Split into five cohesive classes with contract-only coupling at the seam:

- `Invoice`: lines + subtotal only (encapsulated, copy-out snapshots,
  guarded adds/merges);
- `TaxPolicy` + `VatTaxPolicy`: tax rule alone, rate validated 0–100;
- `InvoiceFormatter` + plain-text implementation: presentation alone;
- `InvoiceSender` + recording implementation: delivery alone;
- `BillingService`: checkout workflow only (non-empty guard → tax →
  format → send → return receipt), depending exclusively on the three
  contracts injected at construction (null-guarded, `#private`).

## Alternatives considered

| Option | Why not chosen |
|---|---|
| God `InvoiceManager` (lines + tax + format + send + persist) | Low cohesion and tight coupling fused; every mechanism change ripples everywhere |
| Cohesive pieces, concrete wiring inside the service | Cohesion kept but coupling tight: service edits per mechanism change, tests need real mechanisms |
| Static service locator for collaborators | Hides dependencies — coupling becomes invisible, not loose |

## Consequences

- **Gains:** tax/format/delivery each change in exactly one class;
  checkout verified end-to-end with fakes for all three contracts;
  ripple effects are drawable and minimal.
- **Costs / limits:** wiring + contract design up front; indirection
  when tracing; looseness must be policed against coordinator creep
  and hidden-coupling shortcuts.
- **Follow-ups:** Lesson 04 revisits encapsulation as a *design*
  concern (Tell Don't Ask, invariants under collaboration); Stage 3
  formalizes SRP/DIP; Stage 9 places these boundaries in layers.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/billing/README.md](../examples/billing/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
