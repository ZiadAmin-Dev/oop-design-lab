# Lesson 03 Diagrams — Source Notes

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for shape, sequence diagram for one interaction, flowchart
for runtime dispatch over time. Notation follows
[UML reference class diagrams](../../../../reference/uml/class-diagrams.md)
and
[sequence diagrams](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What is the converter hierarchy, and what does each subclass override? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| What happens, step by step, during one `convert` call? | `sequenceDiagram` with `autonumber` | [02-convert-sequence.md](./02-convert-sequence.md) |
| How does a base-typed reference reach the subclass's `convertContent`? | `flowchart` (static dispatch steps) | [03-runtime-dispatch.md](./03-runtime-dispatch.md) |

There is deliberately **no state diagram** here: a converter has no
meaningful lifecycle states whose allowed behavior changes — drawing one
would be decoration, which the toolkit forbids. The class diagram is
intentionally **not copied here** (embed in the teaching Markdown; avoid
two copies of the same diagram).
