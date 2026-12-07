# TypeScript Learning Guidelines

The toolchain decision is recorded in [ADR-004](../design-decisions/ADR-004-typescript-toolchain.md).

## Toolchain

- Runtime and package manager: **Node.js** with **npm** (observed: Node `v24.15.0`, npm `11.12.1`).
- Language: **TypeScript** in strict mode (observed: `^7.0.2`; each lab pins exact versions in its `package-lock.json`).
- Test framework: **Vitest**, used consistently in every lab.
- Project layout: one independent package per lab (`package.json`, `src/`, `tests/`); see [ADR-002](../design-decisions/ADR-002-independent-labs.md).

## Language rules

- Enable `"strict": true` in every `tsconfig.json`.
- Use `private` by default and expose the smallest useful public API.
- Prefer `readonly` properties for identity and other set-once values (compiler-enforced).
- Use ECMAScript `#private` fields when a rule must also hold at run time (a getter with no setter), and know that the `private` keyword is compile-time only.
- Use `interface` for a meaningful contract and `abstract class` when shared state or a fixed workflow is justified.
- Use inheritance only when the subtype can safely stand in for the base type.
- Validate invariants in constructors and state-changing methods, so invalid objects cannot exist. Guard numbers with `Number.isFinite` — comparisons such as `NaN < 0` are `false`.
- Keep examples framework-free unless a lesson requires a framework boundary.
- Avoid advanced language features when they hide the concept being taught.

## Naming and tests

- Use explicit domain names from the ubiquitous language, not generic names like `Manager` or `Helper`. Classes are `PascalCase`; members are `camelCase`.
- Write tests as behavior sentences in `describe`/`it` blocks, asserting observable behavior through the public API — not private implementation details. Arrange–Act–Assert, one behavior per test.
- Run both gates in every lab: `npm test` and `npm run typecheck` (`tsc --noEmit`), and report the real result.

## Note

These are learning conventions, not a style guide to enforce mechanically. If a rule obscures the lesson, explain the exception in that lab's `design-decisions/` folder.
