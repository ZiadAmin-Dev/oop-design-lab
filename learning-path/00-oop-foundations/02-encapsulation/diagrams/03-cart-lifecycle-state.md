# Diagram 03 — Cart Empty/Active Lifecycle (State Machine)

**Question this diagram answers:** what are a cart's meaningful states, and
which valid events move it between them? Rejected calls are *not*
transitions — they throw and change nothing.

```mermaid
stateDiagram-v2
    [*] --> Empty
    Empty --> Active : addItem(...) [valid]
    Active --> Active : addItem(...) [valid]
    Active --> Active : removeItem(name) [other lines remain]
    Active --> Empty : removeItem(name) [last line]
    Empty --> [*] : discarded
    Active --> [*] : discarded
```

**Read it as:** a new cart starts `Empty`. The first valid `addItem` makes
it `Active`; further valid adds and removes keep it active while lines
remain. Removing the last line returns it to `Empty`. Invalid calls
(blank name, bad price/quantity, missing item) never appear as arrows —
by design, they leave the current state untouched, which the tests assert.

**Back to the lesson:** [Lesson §6 — tests](../README.md#6-tests). Notation:
[state machine diagram reference](../../../../reference/uml/state-machine-diagrams.md).
