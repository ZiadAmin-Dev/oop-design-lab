# Repository Architecture Decision Records

Use this folder only for decisions that affect the learning repository as a whole. Local lab design choices belong in that lab's `design-decisions/` folder.

## ADR index

| ADR | Decision | Status |
|---|---|---|
| [ADR-001](./ADR-001-original-toolchain.md) | Original toolchain (historical pointer) | Superseded by ADR-004 |
| [ADR-002](./ADR-002-independent-labs.md) | Independent labs instead of one mega-solution | Accepted |
| [ADR-003](./ADR-003-english-only-documentation.md) | English-only documentation | Accepted |
| [ADR-004](./ADR-004-typescript-toolchain.md) | TypeScript toolchain: Node.js, strict mode, Vitest | Accepted |

## Rules

- Number ADRs sequentially and never reuse a number.
- An accepted ADR is not frozen. Supersede it with a new ADR when the environment or goal changes, and update this index.
- Keep the reasoning, not just the outcome: context, decision, alternatives, and consequences.
