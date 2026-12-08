# Stage 2 Lesson 04 Diagrams — Source Notes (Dependency Design)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for the graph, sequence diagram for one run, flowchart for
dependency direction. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Who depends on whom — concretely or by contract? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does one report flow fetch → format → send? | `sequenceDiagram` with `autonumber` | [02-generate-sequence.md](./02-generate-sequence.md) |
| Which way should dependency arrows point so change ripples least? | `flowchart` | [03-dependency-direction.md](./03-dependency-direction.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
