# Lesson 04 Diagrams — Source Notes

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for shape, sequence diagram for delegation in motion,
flowchart for comparing two structures. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What does the pipeline hold, and what contracts do its parts satisfy? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does one `convert` call delegate across four collaborators? | `sequenceDiagram` with `autonumber` | [02-pipeline-sequence.md](./02-pipeline-sequence.md) |
| Why does composition vary freely where a hierarchy multiplies classes? | `flowchart` (two structures compared) | [03-composition-vs-inheritance.md](./03-composition-vs-inheritance.md) |

There is deliberately **no state diagram**: the pipeline's behavior does
not depend on lifecycle states, so one would be decoration. The class
diagram is intentionally **not copied here** (embed in the teaching
Markdown; avoid two copies of the same diagram).
