# Stage 1 Lesson 03 Diagrams — Source Notes (Cohesion & Coupling)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for boundaries, sequence diagram for one workflow,
flowchart for comparing coupling structures. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Where are the cohesive boundaries, and who depends on which contract? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does checkout flow across policy, formatter, and sender? | `sequenceDiagram` with `autonumber` | [02-checkout-sequence.md](./02-checkout-sequence.md) |
| What does tight coupling look like next to loose coupling? | `flowchart` (two structures compared) | [03-tight-vs-loose-coupling.md](./03-tight-vs-loose-coupling.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
