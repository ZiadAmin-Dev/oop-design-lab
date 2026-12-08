# Stage 3 Lesson 05 Diagrams — Source Notes (ISP)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for role boundaries, sequence diagram for one service call,
flowchart for comparing fat vs. segregated contracts. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Which role contracts exist, and who implements which? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does printing flow when the service depends on one role only? | `sequenceDiagram` with `autonumber` | [02-printing-sequence.md](./02-printing-sequence.md) |
| What does a fat interface force, side by side with segregation? | `flowchart` (two structures compared) | [03-fat-vs-segregated.md](./03-fat-vs-segregated.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
