# Stage 4 Lesson 02 Diagrams — Source Notes (Dependency Injection)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for the wiring graph, sequence diagram for one repair,
flowchart for choosing an injection form. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| Who is wired to whom — constructor core, property logger, per-call payment? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does one repair flow scanner → stock → payment → printer → audit? | `sequenceDiagram` with `autonumber` | [02-repair-sequence.md](./02-repair-sequence.md) |
| Which injection form fits a dependency — required, optional, or per-call? | `flowchart` | [03-injection-forms.md](./03-injection-forms.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
