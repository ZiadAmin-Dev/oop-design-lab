# Authoring Toolkit

Use this page when creating or editing anything in `learning-path/`. It gives agents one place to decide **which tool fits the question**, so lessons stay consistent and reviewable.

The rule is simple: **text first, pictures second, proof third**. A diagram supports the explanation; it does not replace it.

## Which tool answers which question

| Question in a lesson | Tool | Where it lives |
|---|---|---|
| What objects exist and what are their responsibilities? | Mermaid `classDiagram` | In the lesson Markdown |
| How do objects collaborate in one use case? | Mermaid `sequenceDiagram` with `autonumber` | In the lesson Markdown |
| What states and events does an object have? | Mermaid `stateDiagram-v2` | In the lesson Markdown |
| What is the shape of the domain data? | Mermaid `erDiagram`, used sparingly | In the lesson Markdown |
| What is the workflow, branching, or dependency direction? | Mermaid `flowchart` | In the lesson Markdown |
| Does the design actually work? | C# project + xUnit tests | `examples/…/src/` and `tests/` |
| What should the learner try before seeing the answer? | Exercise with task-list criteria | `exercises/` |
| How do I hide a hint until it is wanted? | `<details>` block | `exercises/` |
| Are all links still valid? | A local link checker kept outside this repository | Run before committing |

## Mermaid starter snippets

GitHub renders these automatically inside a ` ```mermaid ` fence.

### Class

```mermaid
classDiagram
    class Order {
        -Guid id
        +Add(line) void
        +Total() decimal
    }
    class OrderLine
    Order "1" *-- "1..*" OrderLine
```

### Sequence

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant S as OrderService
    User->>S: PlaceOrder(cmd)
    S-->>User: Confirmed
```

### State

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Active : start
    Active --> [*] : stop
```

### Workflow

```mermaid
flowchart LR
    Controller[Controller] --> Service[Application service]
    Service --> Domain[Domain]
```

### Domain data shape

```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_LINE : contains
```

Keep each snippet small. Follow `reference/uml/` for notation and naming.

## Progressive diagrams instead of animation

Animation is usually the wrong tool here: it cannot be diffed, searched, or read in a pull request, and GitHub does not animate Mermaid.

When a lesson needs to show change over time, use **progressive static diagrams**:

1. Draw the starting state in one small diagram.
2. Draw the next state in a second small diagram.
3. Add a one-sentence caption explaining what changed.
4. Stop when the idea is clear — usually two or three diagrams are enough.

This teaches the same sequence as an animation while staying text-based and reviewable. It also follows the `AGENTS.md` rule about splitting large diagrams.

## When animation is allowed

An animated GIF is an **exception**, not a default. Use one only when motion itself is the lesson — for example, a state machine reacting to several events in order — and static steps genuinely fail to show it.

If you use one, all of these must be true:

- The file is short, silent, and captioned.
- It lives in that lesson's `diagrams/` folder.
- The Mermaid source or an equivalent text description is kept in the lesson Markdown.
- A plain-English explanation stands alone without the animation.
- The lesson still works if the GIF cannot be loaded.

Never use an external embedded video as the only explanation. Put such links in `reference/reading-list.md` as supplemental material.

## File placement

- Embed Mermaid blocks directly in the Markdown that needs them; GitHub will render them.
- Use a lesson's `diagrams/` folder for source notes or an approved exception file.
- Avoid keeping two copies of the same diagram in different places.
- Put runnable proof in `examples/<name>/src/` and `examples/<name>/tests/`.
- Put exercises in `exercises/` and design rationale in `design-decisions/`.

## Validate before committing

1. Check Mermaid syntax in `mermaid.live`, or optionally with `npx -y @mermaid-js/mermaid-cli`. No package needs to be installed for normal work.
2. Verify that every local link resolves. Use a link checker kept outside this repository; helper scripts are not published here.

3. Run `dotnet test` for any C# example and report the real result.
4. Confirm the quality checklist below.

## Quality checklist

- [ ] The diagram answers one design question.
- [ ] Every diagram has a short "read it as" explanation.
- [ ] No diagram has more than roughly 10–12 elements; split if it does.
- [ ] Multiplicity and labels express real rules only.
- [ ] No ASCII art or PlantUML in Markdown.
- [ ] Exercises reveal hints progressively and use checkboxes for criteria.
- [ ] Behavior claims are backed by tests that were actually run.
- [ ] All local links resolve.

## Related

- [AGENTS.md](../../AGENTS.md)
- [Learning method](./learning-method.md)
- [UML reference](../../reference/uml/README.md)
- [Lesson template](../templates/lesson-template.md)
- [ADR-001: toolchain](../design-decisions/ADR-001-csharp-toolchain.md)
