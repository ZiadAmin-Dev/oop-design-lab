# Stage 3 Lesson 04 Diagrams — Source Notes (LSP)

Each diagram answers **one** question, in simple English first. Diagram type
follows [authoring toolkit](../../../../docs/overview/authoring-toolkit.md):
class diagram for the hierarchy, sequence diagram for dispatch in motion,
flowchart for the substitutability checklist. Notation follows
[class diagram reference](../../../../reference/uml/class-diagrams.md) and
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).

| Question | Diagram | Where |
|---|---|---|
| What does the shape hierarchy promise, and who inherits it? | `classDiagram` | Embedded in [Lesson §3](../README.md#3-small-typescript-example) so GitHub renders it beside the explanation |
| How does canvas total dispatch through the base contract? | `sequenceDiagram` with `autonumber` | [02-canvas-sequence.md](./02-canvas-sequence.md) |
| What four questions must a new subtype pass before it joins? | `flowchart` | [03-lsp-checklist.md](./03-lsp-checklist.md) |

The class diagram is intentionally **not copied here** (embed in the
teaching Markdown; avoid two copies of the same diagram).
