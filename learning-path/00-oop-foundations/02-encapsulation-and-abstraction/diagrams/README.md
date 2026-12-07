# Lesson 02 Diagrams — Source Notes

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for shape, sequence diagram for one interaction, state diagram
for lifecycle over time. Notation follows
[UML reference class diagrams](../../../../reference/uml/class-diagrams.md),
[sequence diagrams](../../../../reference/uml/sequence-diagrams.md), and
[state machine diagrams](../../../../reference/uml/state-machine-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What is the public shape of `ShoppingCart`, and what is hidden inside it? | `classDiagram` + instance flowchart | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| What happens, step by step, when `addItem` succeeds or is rejected? | `sequenceDiagram` with `autonumber` | [02-add-item-sequence.md](./02-add-item-sequence.md) |
| When is a cart empty, and when does it have items? | `stateDiagram-v2` | [03-cart-lifecycle-state.md](./03-cart-lifecycle-state.md) |

The class and instance diagrams are intentionally **not copied here** — the
authoring toolkit says to embed Mermaid directly in the Markdown that teaches
it and to avoid keeping two copies of the same diagram in different places.
This folder holds the supporting source-note diagrams for the interaction
and lifecycle questions, each with its Mermaid source and a plain-English
reading.
