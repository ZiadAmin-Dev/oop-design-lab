# Diagram 03 — Dependency Classification Map (Flowchart)

**Question this diagram answers:** the counter touches four outside
things. Which kind is each — and therefore who can change it, and how
often should we expect that change?

```mermaid
flowchart LR
    Desk["OrderDesk<br/>(business policy)"]

    subgraph Business["BUSINESS — our rules & concepts (most stable)"]
        B1["stock availability concept<br/>cutoff rule"]
    end

    subgraph External["EXTERNAL — outside our process (most volatile)"]
        E1["Clock / system time<br/>(ambient environment)"]
        E2["PaymentGateway vendor<br/>(SDK, network, terms)"]
    end

    subgraph Infra["INFRASTRUCTURE — mechanisms serving the business"]
        I1["receipt printer device<br/>(paper, drivers, queues)"]
        I2["in-memory ledger impl<br/>(a database could replace it)"]
    end

    Desk --> B1
    Desk --> E1
    Desk --> E2
    Desk --> I1
    I2 -.-> B1
```

Caption: classification is by the *role at the boundary*, not by the
implementation. The stock *concept* is business; its in-memory
implementation is infrastructure (dotted arrow) — a database ledger
replaces the implementation without the policy noticing. External
dependencies (time, payment vendor) change on *their* schedule, which
is exactly why the policy arrows land on contracts (§2.4–§2.5).

**Back to the lesson:** [Lesson §2 — classification](../README.md#2-concept-explanation).
