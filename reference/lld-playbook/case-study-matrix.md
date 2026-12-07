# Case Study Matrix

A guide to which concepts each case study is likely to exercise. Confirm the focus during design; do not treat this as a fixed answer.

| # | Case study | Likely focus | Useful references |
|---|---|---|---|
| 01 | [Notification System](../../case-studies/01-notification-system/README.md) | Multiple delivery channels, Strategy/Adapter, Observer, dependency inversion | [Strategy](../pattern-catalog/behavioral.md), [SOLID](../design-principles/solid.md) |
| 02 | [Parking Lot](../../case-studies/02-parking-lot/README.md) | Composition, capacity rules, vehicle types, pricing variation | [Composition](../design-principles/other-principles.md), [State](../pattern-catalog/behavioral.md) |
| 03 | [Vending Machine](../../case-studies/03-vending-machine/README.md) | State transitions, invalid events, inventory rules | [State machines](../uml/state-machine-diagrams.md), [State pattern](../pattern-catalog/behavioral.md) |
| 04 | [Library Management](../../case-studies/04-library-management/README.md) | Entities, value objects, relationships, lifecycle, lending rules | [DDD blocks](../domain-and-ddd/building-blocks.md), [Class diagrams](../uml/class-diagrams.md) |
| 05 | [Payment Processing](../../case-studies/05-payment-processing/README.md) | Provider variation, retries, adapters, boundaries | [Adapter](../pattern-catalog/structural.md), [Reliability](../backend-concerns/reliability-and-async.md) |
| 06 | [Elevator System](../../case-studies/06-elevator-system/README.md) | State, scheduling policy, concurrent state updates | [State](../../learning-path/05-design-patterns/behavioral/state/README.md), [Concurrency](../backend-concerns/reliability-and-async.md) |
| 07 | [Food Ordering](../../case-studies/07-food-ordering/README.md) | Aggregates, workflow, pricing rules, use cases | [Aggregates](../domain-and-ddd/building-blocks.md), [Sequence diagrams](../uml/sequence-diagrams.md) |
| 08 | [Booking / Reservation](../../case-studies/08-booking-reservation/README.md) | Invariants, double-booking, time rules, consistency boundaries | [Modeling checklist](../domain-and-ddd/modeling-checklist.md), [DDD blocks](../domain-and-ddd/building-blocks.md) |
| 09 | [Splitwise / Expense Sharing](../../case-studies/09-splitwise-expense-sharing/README.md) | Value objects, domain services, settlement algorithms | [Value objects](../domain-and-ddd/building-blocks.md), [Test design](../testing-and-quality/test-design-checklist.md) |

## How to use this table

Pick a case study, then read only the linked references before starting. Do not read every reference up front; look things up when a design decision requires them.

## Related

- [Case studies](../../case-studies/README.md)
- [Design checklist](./design-checklist.md)
