# Lesson 05 Diagrams — Source Notes (Composition)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for shape, sequence diagram for collaboration in motion,
flowchart for comparing structures. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What does the pipeline hold, and what contracts do its parts satisfy? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How do the parts collaborate during one conversion? | `sequenceDiagram` with `autonumber` | [02-pipeline-sequence.md](./02-pipeline-sequence.md) |
| Why do independent choices stay independent under composition? | `flowchart` (two structures compared) | [03-composition-vs-inheritance.md](./03-composition-vs-inheritance.md) |

Forwarding messages in depth — delegation as its own topic — is Lesson 06,
so it is deliberately only touched here. The class diagram is intentionally
**not copied here** (embed in the teaching Markdown; avoid two copies).
