# Design Decision 001: Repair Shop DI Forms for Stage 4 Lesson 02

- Status: Accepted (for this learning lab)
- Date: 2026-12-08
- Supersedes: none

## Context

Stage 4 Lesson 02 teaches dependency injection: constructor/property/
method forms, DI vs DIP vs Service Locator, manual DI, containers, and
the Composition Root. The lab must show all three forms *earning*
their place on one class — not three toy classes. A bike repair shop
is ideal: a required core, a genuinely optional audit trail, and a
payment choice that is per-customer.

## Decision

- **Constructor injection** for the always-required core
  (`PartsStock`, `DiagnosticScanner`, `InvoicePrinter`): fail-fast
  null guards, immutable fields, the desk is complete at birth.
- **Property injection** (`setAuditLogger`) for the optional audit
  logger: repairs work loggerless; attaching/replacing after
  construction is the documented trade-off, successes only are logged.
- **Method injection** for payment: `bookRepair(..., payment)` —
  each customer pays their own way; the desk stores no gateway.
- **Manual Composition Root** (`createRepairShop`): the single place
  knowing concrete classes, wiring constructor + property forms.
  No container library — the graph is small enough to write by hand,
  and the hand-written root keeps the graph visible (§2.5).

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Constructor for everything (stored gateway, mandatory logger) | Payment choice is per-job, not per-desk; a mandatory logger forces no-op fakes for a genuinely optional concern |
| Global Service Locator (`Registry.get("payment")`) | Dependencies vanish from signatures; graph becomes fiction; tests fight global state |
| DI container library now | Automates a 5-node graph nobody has read yet; magic hides the wiring Lesson 02 teaches |

## Consequences

- **Gains:** each form's lifetime is testable (unusable-without-core,
  works-without-logger, same desk two gateways); assembly is one
  readable function; fakes drive the desk with zero source edits.
- **Costs / limits:** property phase means a partly-wired desk exists
  briefly (by design — logger is optional); method injection puts
  guards on every call; no scopes/lifetimes (transient vs singleton)
  yet — Stage 9/10 territory.
- **Follow-ups:** Lesson 03 designs the contracts being injected;
  Lesson 04 places these forms at backend boundaries (DB, payment,
  mail ports); Stage 9 revisits containers/Composition Root at scale.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/repair-shop/README.md](../examples/repair-shop/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
