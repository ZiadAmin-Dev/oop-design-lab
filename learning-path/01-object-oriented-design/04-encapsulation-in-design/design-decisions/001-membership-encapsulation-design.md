# Design Decision 001: Membership Encapsulation Design for Stage 1 Lesson 04

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 1 Lesson 04 must teach encapsulation as a *design* judgment:
business rules and invariants placed with the state they govern,
getters/setters evaluated honestly, and Tell Don't Ask versus
Ask-decide-poke — runnable, with refusals provable by tests. A gym
membership fits: cumulative freeze limits, terminal cancellation,
entry eligibility, and charge-by-status are crisp rules over small state.

## Decision

- `MembershipPlan` is an immutable fact object (validated name/fee/limit,
  getter-only) with no behavior beyond its facts;
- `Membership` owns all lifecycle rules: freeze (active-only, whole
  days, cumulative ≤ plan limit), unfreeze, terminal cancel,
  entry decision (`enterGym`), and charge-by-status (`monthlyCharge`);
- there are no domain setters; the only mutation doors are the guarded
  behaviors above, and invalid requests throw before any state changes;
- `FrontDesk` is a registry + teller: it creates/finds memberships and
  forwards check-in/freeze/cancel, never reading status to decide.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Anemic `MembershipData` + policing desk service | Rules scatter to every caller; invalid states representable; policy changes hunt callers |
| Setter-based bean model | Setters bypass limits/accounting/terminal rules — invalid objects manufacturable |
| External `MembershipPolicy` owning all rules | Membership would still expose the state policy needs; two homes per rule; refusal atomicity split |

## Consequences

- **Gains:** each rule has one home and one refusal site; desk code is
  a thin teller; lifecycle/limit/terminal proofs are direct unit tests.
- **Costs / limits:** domain design up front; services look "thin"
  (forwarding) until the rule-home principle is understood; calendar
  proration and mid-term plan changes are deferred.
- **Follow-ups:** Lesson 05 (Object Collaboration) formalizes the
  message-passing boundary this lesson assumes (Demeter, chains);
  Stage 6 revisits rich vs. anemic modelling as DDD aggregates.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/gym-membership/README.md](../examples/gym-membership/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
