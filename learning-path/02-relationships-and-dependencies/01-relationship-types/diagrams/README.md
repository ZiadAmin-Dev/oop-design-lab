# Stage 2 Lesson 01 Diagrams — Source Notes (Relationship Types)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for structure, sequence diagram for one interaction,
flowchart for a classification decision. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Which relationship connects catalog–book, order–line, customer–order? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How is a dependency (uses-a formatter) different from a held collaborator? | `sequenceDiagram` with `autonumber` | [02-dependency-sequence.md](./02-dependency-sequence.md) |
| Given two classes, which relationship is the honest one? | `flowchart` (decision path) | [03-which-relationship.md](./03-which-relationship.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
