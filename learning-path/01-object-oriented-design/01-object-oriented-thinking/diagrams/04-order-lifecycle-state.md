# Diagram 04 — Order Draft/Submitted Lifecycle (State Machine)

**Question this diagram answers:** how does an order's allowed behavior
depend on its current state? This is why `Order` — not a data record —
owns the submit rule.

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Draft : addItem(item, qty) [valid]
    Draft --> Submitted : submit() [has lines]
    Submitted --> Submitted : total, lines, pricing views
    Submitted --> [*] : printed / archived
    Draft --> [*] : discarded
```

**Read it as:** a new order is a `Draft` and accepts items. Submitting a
non-empty draft moves it to `Submitted`, after which inspection still
works but mutation is refused — `addItem` in `Submitted` is not a
transition, it is an error, as is submitting twice or submitting empty.
The class, not callers, enforces which messages its state allows.

**Back to the lesson:** [Lesson §6 — tests](../README.md#6-tests). Notation:
[state machine reference](../../../../reference/uml/state-machine-diagrams.md).
