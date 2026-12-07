# Stage 2 Lesson 03 Diagrams — Source Notes (Inheritance Design)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for the hierarchy, sequence diagram for payroll in motion,
flowchart for fragile-base ripples. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What does the employee hierarchy share, and what does each kind own? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does payroll dispatch through the base contract? | `sequenceDiagram` with `autonumber` | [02-payroll-sequence.md](./02-payroll-sequence.md) |
| What ripples when a base class changes carelessly? | `flowchart` | [03-fragile-base.md](./03-fragile-base.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
