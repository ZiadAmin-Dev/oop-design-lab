# Stage 2 Lesson 02 Diagrams — Source Notes (Cardinality & Lifecycle)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for multiplicities, sequence diagram for one enrollment,
flowchart for the cardinality decision, state diagram for link lifecycle.
Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md),
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md),
and
[state machine reference](../../../../reference/uml/state-machine-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What are the exact multiplicities on each side? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does one enrollment get created, checked, and linked both ways? | `sequenceDiagram` with `autonumber` | [02-enroll-sequence.md](./02-enroll-sequence.md) |
| When does an enrollment allow grading, and when is it terminal? | `stateDiagram-v2` | [03-enrollment-lifecycle-state.md](./03-enrollment-lifecycle-state.md) |
| How do I pick 1:1 vs 1:N vs M:N (and spot the link object)? | `flowchart` | [04-which-cardinality.md](./04-which-cardinality.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
