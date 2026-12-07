# Diagram 03 — Stable Core, Volatile Edges (Flowchart)

**Question this diagram answers:** where should a design *expect* change
to land, and where should change be blocked from rippling?

```mermaid
flowchart TB
    subgraph Stable["Stable core — rarely changes, protect it"]
        Core["QuoteService<br/>validate, ask, sort"]
        Contract["ShippingRatePolicy<br/>the small promise"]
    end
    subgraph Volatile["Volatile edges — change lives here"]
        Rates["rates & surcharges"]
        Carriers["new carriers / partners"]
    end
    Rates -->|"new policy class"| Contract
    Carriers -->|"new policy class"| Contract
    Contract --> Core
```

**Read it as:** requirements arrive with a stability map. Parcel
validation and cheapest-first quoting are core business logic meant to
stay put; prices, carriers, and surcharge rules are edges that *will*
move when law, fuel, or partners move. The contract is the dam between
them: edge changes become new/changed policy classes, and the core —
its tests, its callers — never ripple. Designing the dam in the wrong
place (or everywhere) is §2.3/§2.6 of the lesson.

**Back to the lesson:** [Lesson §2 — variation points](../README.md#2-concept-explanation).
