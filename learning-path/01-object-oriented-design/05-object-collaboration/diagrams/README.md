# Stage 1 Lesson 05 Diagrams — Source Notes (Object Collaboration)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for structure, sequence diagram for message flow, flowchart
for comparing message chains. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Who holds whom — controller, rooms, lights? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does one message travel controller → room → lights? | `sequenceDiagram` with `autonumber` | [02-turn-on-sequence.md](./02-turn-on-sequence.md) |
| Why does a Demeter-violating chain break when internals move? | `flowchart` (two message styles compared) | [03-message-chains.md](./03-message-chains.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
