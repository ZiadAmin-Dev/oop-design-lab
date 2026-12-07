# Diagram 02 — Using a Formatter Without Holding It (Sequence)

**Question this diagram answers:** what does a *dependency* (Uses-A) look
like in motion — contrasted with the held collaborators of Lesson 05?

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Generator as generator (ReceiptGenerator)
    participant Formatter as formatter (per-call argument)

    User->>Generator: generate(order, formatter)
    Generator->>Formatter: format(order)
    Formatter-->>Generator: receipt text
    Generator-->>User: receipt text
    Note over Generator: no formatter field exists between calls
```

**Read it as:** the formatter appears for exactly one call, as an
argument, and is forgotten. Swap it on the next call and the generator
cannot tell — it holds nothing. That is the weakest, most flexible
link: a *dependency*, not an association, aggregation, or composition.
If the generator needed the same formatter every time, that would be a
held collaborator (association) instead — draw it with a field arrow.

**Back to the lesson:** [Lesson §3 — dependency vs. holding](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
