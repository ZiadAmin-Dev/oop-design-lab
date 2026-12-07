# Stage 1 Lesson 01 Diagrams — Source Notes

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for shape, sequence diagram for one interaction, flowchart
for a method/process, state diagram when behavior depends on state.
Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md),
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md),
and
[state machine reference](../../../../reference/uml/state-machine-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What objects did the cafe requirements produce, and who collaborates with whom? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does placing an order flow across Order, policy, and printer? | `sequenceDiagram` with `autonumber` | [02-place-order-sequence.md](./02-place-order-sequence.md) |
| What is the repeatable method for finding objects in requirements text? | `flowchart` | [03-requirements-to-objects.md](./03-requirements-to-objects.md) |
| When is an order a draft, and when is it closed? | `stateDiagram-v2` | [04-order-lifecycle-state.md](./04-order-lifecycle-state.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
