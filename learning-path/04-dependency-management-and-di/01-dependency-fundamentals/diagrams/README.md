# Stage 4 Lesson 01 Diagrams — Source Notes (Dependency Fundamentals)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for the dependency graph, sequence diagram for one order,
flowchart for the classification map. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Who depends on whom — and through which contracts? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does one order flow desk → clock/stock/payment/printer, refusals first? | `sequenceDiagram` with `autonumber` | [02-order-sequence.md](./02-order-sequence.md) |
| Which bakery dependency is business, infrastructure, or external? | `flowchart` | [03-dependency-map.md](./03-dependency-map.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
