# Lesson 01 Diagrams — Source Notes

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for shape, sequence diagram for one interaction, state diagram
for lifecycle over time. Notation follows
[UML reference class diagrams](../../../../reference/uml/class-diagrams.md),
[sequence diagrams](../../../../reference/uml/sequence-diagrams.md), and
[state machine diagrams](../../../../reference/uml/state-machine-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What is the shape of `BankAccount`, and what do two objects of it look like? | `classDiagram` + instance flowchart | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| What happens, step by step, when `withdraw` succeeds or fails? | `sequenceDiagram` with `autonumber` | [02-withdraw-sequence.md](./02-withdraw-sequence.md) |
| When is an object born, alive, and no longer reachable? | `stateDiagram-v2` | [03-object-lifetime-state.md](./03-object-lifetime-state.md) |

The class and instance diagrams are intentionally **not copied here** — the
authoring toolkit says to embed Mermaid directly in the Markdown that teaches
it and to avoid keeping two copies of the same diagram in different places.
This folder holds the supporting source-note diagrams for the sequence and
lifetime questions, each with its Mermaid source and a plain-English reading.
