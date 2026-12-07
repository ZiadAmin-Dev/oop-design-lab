# Lesson 03 Diagrams — Source Notes (Abstraction)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for shape, sequence diagram for interaction, flowchart for
comparing implementations behind one contract. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What is the contract, and which implementations hide behind it? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does the display use any sensor without knowing which? | `sequenceDiagram` with `autonumber` | [02-display-sequence.md](./02-display-sequence.md) |
| What stays the same when the implementation behind the contract changes? | `flowchart` | [03-implementation-swap.md](./03-implementation-swap.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
