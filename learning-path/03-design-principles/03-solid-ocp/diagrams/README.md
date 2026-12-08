# Stage 3 Lesson 03 Diagrams — Source Notes (OCP)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for the extension seam, sequence diagram for one pricing run,
flowchart for the closed-core comparison. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Where is the extension seam, and what implementations plug into it? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How do promotions apply in sequence without the engine knowing kinds? | `sequenceDiagram` with `autonumber` | [02-pricing-sequence.md](./02-pricing-sequence.md) |
| Why does a type-switch edit the centre while a contract addition does not? | `flowchart` (two mechanisms compared) | [03-closed-core.md](./03-closed-core.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
