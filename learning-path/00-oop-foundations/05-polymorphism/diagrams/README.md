# Lesson 05 Diagrams — Source Notes (Polymorphism)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for shape, sequence diagram for dispatch in motion,
flowchart for comparing two mechanisms. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What contract do all channels share, and who implements it? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does one broadcast call reach each actual channel object? | `sequenceDiagram` with `autonumber` | [02-broadcast-sequence.md](./02-broadcast-sequence.md) |
| Why is dispatch better than a type-switch at every call site? | `flowchart` (two mechanisms compared) | [03-dispatch-vs-switch.md](./03-dispatch-vs-switch.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
