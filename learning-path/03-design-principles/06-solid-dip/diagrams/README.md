# Stage 3 Lesson 06 Diagrams — Source Notes (DIP)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for the dependency graph, sequence diagram for one check,
flowchart for the inversion comparison. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Who depends on whom — policy on contracts, details inward? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does one alarm check flow sensor → policy → device? | `sequenceDiagram` with `autonumber` | [02-alarm-sequence.md](./02-alarm-sequence.md) |
| What inverts, exactly, between the two dependency directions? | `flowchart` | [03-inversion.md](./03-inversion.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
