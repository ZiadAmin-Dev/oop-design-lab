# Stage 1 Lesson 02 Diagrams — Source Notes (Responsibilities)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for boundaries, sequence diagram for one workflow,
flowchart for comparing structures. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Where are the boundaries — who owns tasks, collection, announcing? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does completing a task flow across board, task, and notifier? | `sequenceDiagram` with `autonumber` | [02-complete-task-sequence.md](./02-complete-task-sequence.md) |
| What changes when one god class splits into single-responsibility objects? | `flowchart` (two structures compared) | [03-god-vs-split.md](./03-god-vs-split.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
