# Stage 1 Lesson 04 Diagrams — Source Notes (Encapsulation in Design)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for boundaries, sequence diagram for Tell-Don't-Ask in
motion, state diagram when behavior depends on state. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md),
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md),
and
[state machine reference](../../../../reference/uml/state-machine-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Where do plan, membership rules, and desk coordination live? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does check-in *tell* instead of asking the membership to decide? | `sequenceDiagram` with `autonumber` | [02-check-in-sequence.md](./02-check-in-sequence.md) |
| Which transitions does a membership allow from each state? | `stateDiagram-v2` | [03-membership-state.md](./03-membership-state.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
