# Lesson 04 Diagrams — Source Notes (Inheritance)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for shape, sequence diagram for one interaction, flowchart
for construction order over time. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What does the converter hierarchy look like, and what is shared vs. overridden? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does one `convert` call flow through the base template? | `sequenceDiagram` with `autonumber` | [02-convert-sequence.md](./02-convert-sequence.md) |
| In what order do subclass and base constructors run? | `flowchart` (static steps) | [03-super-constructor-chain.md](./03-super-constructor-chain.md) |

Runtime dispatch through base references is the *next* lesson
(04 — Polymorphism), so it is deliberately not drawn here. The class
diagram is intentionally **not copied here** (embed in the teaching
Markdown; avoid two copies of the same diagram).
