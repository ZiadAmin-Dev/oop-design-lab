# Stage 3 Lesson 01 Diagrams — Source Notes (GRASP)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for boundaries, sequence diagram for one system event,
flowchart for the responsibility-assignment map. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Who owns what in the checkout design? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does the Controller coordinate one order placement? | `sequenceDiagram` with `autonumber` | [02-place-order-sequence.md](./02-place-order-sequence.md) |
| Which GRASP question assigned each responsibility in §3? | `flowchart` (assignment map) | [03-grasp-map.md](./03-grasp-map.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
