# Diagram 02 — Quoting Across a Variation Point (Sequence)

**Question this diagram answers:** who sends what to whom when quotes are
produced — and what happens when a *new* policy arrives?

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Service as service (QuoteService)
    participant Standard as standard policy
    participant Express as express policy
    participant Pigeon as new policy (added later)

    User->>Service: quote(weightKg, distanceKm)
    Service->>Service: validate parcel inputs
    Service->>Standard: priceFor(weight, distance)
    Standard-->>Service: price
    Service->>Express: priceFor(weight, distance)
    Express-->>Service: price
    Service->>Pigeon: priceFor(weight, distance)
    Pigeon-->>Service: price
    Service-->>User: quotes sorted cheapest-first
```

**Read it as:** the service's arrows to policies are the variation point.
The pigeon policy did not exist when `QuoteService` was written — it
joined by implementing `ShippingRatePolicy` and being passed in at
assembly. Service code, validation, sorting: untouched. That is change
landing exactly where the diagram predicted it would.

**Back to the lesson:** [Lesson §3 — stable coordinator](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
