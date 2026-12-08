# Stage 3 Lesson 07 Diagrams — Source Notes (Additional Principles)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for the dependency graph, sequence diagram for one lend,
flowchart for the smell-to-principle map. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Who depends on whom — contracts, composed policies, one-hop answers? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does one lend flow service → repository → loan → notifier, with refusals first? | `sequenceDiagram` with `autonumber` | [02-lend-sequence.md](./02-lend-sequence.md) |
| Which principle answers which smell from the §1 first version? | `flowchart` | [03-principle-map.md](./03-principle-map.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
