# UML Reference

Diagrams in this folder are written in **Mermaid**. GitHub renders them automatically when you open the Markdown file. No image files, no external service, and no manual export step are needed.

To preview locally, use an editor with Mermaid support (for example, VS Code with a Markdown Preview Mermaid extension) or paste a snippet into [mermaid.live](https://mermaid.live/).

Every diagram is followed by a short plain-English explanation, so the page still makes sense before rendering.

## Priority order

1. **Class diagrams** — structure, responsibilities, relationships.
2. **Sequence diagrams** — interaction and collaboration over time.
3. **State machine diagrams** — lifecycle of a stateful object.
4. **Other diagrams** — use case, activity, component, package.

## Pages

| Page | Quick answers |
|---|---|
| [Class diagrams](./class-diagrams.md) | Visibility, multiplicity, association, aggregation, composition, inheritance, realization |
| [Sequence diagrams](./sequence-diagrams.md) | Lifelines, messages, activation, `alt` / `opt` / `loop` fragments |
| [State machine diagrams](./state-machine-diagrams.md) | States, transitions, events, guards, actions, initial/final states |
| [Other diagrams](./other-diagrams.md) | Use case, activity, component, package |

## Rules for this repository

- Draw a diagram only when it answers a concrete design question.
- Show multiplicities when they are real business rules.
- Name relationships with verbs where the meaning is not obvious.
- Do not draw a class for every TypeScript type; show objects that carry design responsibility.
- Keep one question per diagram. A giant diagram usually means several diagrams are needed.
- Use the [authoring toolkit](../../docs/overview/authoring-toolkit.md) to choose a diagram type and validate output before committing.

## Related

- [UML module](../../learning-path/07-uml-and-diagrams/README.md)
