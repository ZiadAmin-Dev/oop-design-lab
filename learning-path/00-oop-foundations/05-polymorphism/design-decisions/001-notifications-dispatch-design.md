# Design Decision 001: Notification Dispatch for Lesson 05 (Polymorphism)

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Lesson 05 (Polymorphism, alone) must teach runtime dispatch through a
contract, upcasting/mixed collections, open/closed addition of kinds,
safe `instanceof` narrowing vs. unsafe `as`, and substitutability —
with a runnable example where the caller demonstrably knows nothing
about kinds. Lesson 04 (Inheritance) already covered abstract bases;
this lesson deliberately uses an interface to show dispatch does not
require a hierarchy.

## Decision

- One capability contract, `NotificationChannel.send(recipient, message)`,
  implemented by `EmailChannel`, `SmsChannel`, and `PushChannel`, each
  enforcing its own recipient shape;
- `Notifier` holds contract-typed channels (defensively copied,
  non-empty, null-free) and broadcasts by mapping `send` over them in
  order — fail-fast on the first throw, no kind branches anywhere;
- new kinds (including object-literal fakes in tests) plug in by
  implementing the contract, with zero edits to `Notifier`;
- subtype-specific access, when genuinely needed, uses `instanceof`
  narrowing; blind `as` assertions are treated as defects.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Central type-switch on a kind string | Every new kind edits the center; kind knowledge leaks to all callers |
| Abstract-class channels | Only a capability is shared — no state/workflow to inherit; an interface states that honestly |
| Dispatcher class with an internal switch | Moves the switch pain inside one class; same coupling, better hiding |

## Consequences

- **Gains:** kind-agnostic callers; test fakes substitute freely;
  per-kind rules live with their kind; broadcast order/fail-fast are
  directly provable.
- **Costs / limits:** contract design is load-bearing (fat contracts
  punish every implementation); dispatch flow is indirect to trace;
  substitutability must be policed in review (Stage 3 formalizes).
- **Follow-ups:** Lesson 06 (Composition) assembles objects like
  `Notifier` from such contracts as a matter of structure, not just
  dispatch; Stage 3 grades contract honesty (LSP).

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/notifications/README.md](../examples/notifications/README.md)
- Previous lesson: [../../04-inheritance/README.md](../../04-inheritance/README.md)
