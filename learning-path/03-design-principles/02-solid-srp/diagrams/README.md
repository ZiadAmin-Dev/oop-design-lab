# Stage 3 Lesson 02 Diagrams — Source Notes (SRP)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for boundaries, sequence diagram for the registration flow,
flowchart for reasons-to-change mapping. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Who owns validation, hashing, storage, and announcing? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does one registration flow across the four experts? | `sequenceDiagram` with `autonumber` | [02-register-sequence.md](./02-register-sequence.md) |
| Which single class had four reasons to change — and where did each go? | `flowchart` | [03-reasons-to-change.md](./03-reasons-to-change.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
