# Diagram 02 — Canvas Totals Through the Base Contract (Sequence)

**Question this diagram answers:** who sends what to whom when the canvas
totals areas — and where would a substitutability violation surface?

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Canvas as canvas (Canvas)
    participant Shapes as shapes (Shape...)

    User->>Canvas: totalArea()
    loop every shape on the canvas
        Canvas->>Shapes: area()
        Shapes-->>Canvas: finite number >= 0 (promised)
    end
    Canvas-->>User: grand total
```

**Read it as:** one call shape, three behaviors. The canvas never asks
which kind it holds — it trusts the Shape promise (finite, ≥ 0, stable
across repeats: the lab's contract-loop test asserts exactly that for
every subtype). A subtype breaking any promise — negative areas,
drifting answers, surprise refusals — corrupts this total *without the
canvas changing a line*. That silent corruption is why LSP is checked
at the subtype, not discovered at the consumer.

**Back to the lesson:** [Lesson §3 — substitutability in action](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
