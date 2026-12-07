# Diagram 03 — Membership Lifecycle (State Machine)

**Question this diagram answers:** which transitions does a membership
allow from each state — the rules the object itself enforces?

```mermaid
stateDiagram-v2
    [*] --> Active
    Active --> Frozen : freeze(days) [within plan limit]
    Frozen --> Active : unfreeze()
    Active --> Cancelled : cancel()
    Frozen --> Cancelled : cancel()
    Cancelled --> [*]
    Active --> [*] : discarded while active
    Frozen --> [*] : discarded while frozen
```

**Read it as:** a membership starts `Active`. `freeze` (within the plan's
cumulative limit) moves it to `Frozen`; `unfreeze` returns it. `cancel`
is reachable from both live states and is terminal — from `Cancelled`,
entry, freeze, unfreeze, and re-cancel are all refusals, not transitions.
The plan-limit guard on `freeze` and the terminal rule on `cancel`
are exactly the business rules the object owns (§2 of the lesson).

**Back to the lesson:** [Lesson §6 — tests](../README.md#6-tests). Notation:
[state machine reference](../../../../reference/uml/state-machine-diagrams.md).
