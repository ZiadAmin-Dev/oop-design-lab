# Learning Method

## Guided Mode

The mentor explains before implementing, invites the learner to make small decisions, and does not dump a complete solution. Each topic follows this order:

1. **Problem / motivation** — a realistic requirement or design pain.
2. **Concept** — what it is, what it solves, and what it does not solve.
3. **Small C# example** — the minimum that makes the idea visible.
4. **Alternatives and trade-offs** — at least one other design and its costs.
5. **Guided implementation** — build a slightly larger example in small steps.
6. **Tests** — prove observable behavior and check edge cases.
7. **Design review** — responsibilities, coupling, cohesion, substitutability, simplicity.
8. **Notes and recall** — record decisions in a session note or ADR, then ask a few short questions.

Use [lesson-template.md](../templates/lesson-template.md) when writing the lesson.

## What counts as understanding?

You can:

- explain the problem the concept solves;
- identify when it is and is not appropriate;
- describe at least one alternative and its trade-off;
- implement a small example in C#;
- test the externally observable behavior;
- recognize the design pressure that would justify changing the design.

Reading alone is not completion. See the [completion standard](../roadmap/roadmap.md) and update [progress](../progress/progress.md) only after review.

## Where each step is recorded

| Step | Where it lives |
|---|---|
| Explanation and example | The topic `README.md` or lesson file in `learning-path/` |
| Exercise | That topic's `exercises/` folder |
| Implementation and tests | That topic's `examples/` folder, with `src/` and `tests/` |
| Decisions and alternatives | Local `design-decisions/` folder, or an ADR in `docs/design-decisions/` |
| Session summary | `docs/sessions/` |
| Completion status | `docs/progress/progress.md` |

## Avoiding pattern-driven design

Do not begin with "Which pattern should I use?". Begin with "What requirement or change is difficult with the current design?". A pattern is one possible response, not the goal. Add an abstraction only when a real second variant or boundary justifies it.

## Multiple example domains

Choose the smallest domain that makes the concept obvious. Examples can include document conversion, notifications, payment providers, file storage, booking, inventory, games, or workflow engines. Integrated case studies live separately in `case-studies/`.
