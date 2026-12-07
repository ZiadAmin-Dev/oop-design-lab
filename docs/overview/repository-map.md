# Repository Map

- `learning-path/`: concept-by-concept curriculum. Each module is a teaching unit, not a single product.
- `case-studies/`: end-to-end LLD practice integrating several modules.
- `reference/`: quick-reference library organized by roadmap stage. Start at [`reference/README.md`](../../reference/README.md). It holds lookup tables, notation, and checklists — not lessons.
- `docs/sessions/`: dated records of actual teaching sessions.
- `docs/design-decisions/`: cross-cutting ADRs about the learning repository itself.
- `solutions/`: completed reference solutions, added only after attempting the exercise.
- `scripts/`: small validation helpers. Current tool: [`check-links.ps1`](../../scripts/check-links.ps1).
- `docs/overview/authoring-toolkit.md`: tool choices and validation rules for authors and agents.

## Where should a new item go?
- Explanation of a concept → its `learning-path` module.
- Small isolated demonstration → that module's `examples`.
- Task for the learner → that module's `exercises`.
- A complete system design challenge → `case-studies`.
- A reusable lookup table, notation guide, or checklist → the matching section of `reference`.
- A short term definition → `docs/glossary`.
- A decision with alternatives and consequences → an ADR or local `design-decisions` file.
- A reusable validation helper → `scripts/`.
