# Stage 1 Lesson 06 Diagrams — Source Notes (Design for Change)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for boundaries, sequence diagram for quoting in motion,
flowchart for where change is allowed to land. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What is stable, and where do the volatile rate policies plug in? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does one quote flow across the variation point? | `sequenceDiagram` with `autonumber` | [02-quote-sequence.md](./02-quote-sequence.md) |
| Where should change land — core or edges? | `flowchart` | [03-variation-points.md](./03-variation-points.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
