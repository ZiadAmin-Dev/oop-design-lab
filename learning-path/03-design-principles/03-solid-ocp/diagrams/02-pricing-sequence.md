# Diagram 02 — Pricing Through a Closed Core (Sequence)

**Question this diagram answers:** who sends what to whom when a basket
is priced — and where would a *new* promotion kind enter?

```mermaid
sequenceDiagram
    autonumber
    actor Cashier
    participant Engine as engine (PricingEngine)
    participant P1 as promotion 1
    participant P2 as promotion 2

    Cashier->>Engine: price(lines)
    Engine->>Engine: validate lines, compute subtotal
    Engine->>P1: discountFor(lines, runningSubtotal)
    P1-->>Engine: discount amount
    Engine->>Engine: cap at running, record discount
    Engine->>P2: discountFor(lines, newRunningSubtotal)
    P2-->>Engine: discount amount
    Engine->>Engine: cap, record, compute total
    Engine-->>Cashier: PriceBreakdown
```

**Read it as:** the engine's arrows are identical for every promotion
kind — validate once, ask each policy in order, cap and record.
A third promotion, written next year, appears as one more arrow here
with **zero changes** to the boxes producing the previous arrows.
That unchanged picture is OCP made visible: extension by addition.

**Back to the lesson:** [Lesson §3 — the closed engine](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
