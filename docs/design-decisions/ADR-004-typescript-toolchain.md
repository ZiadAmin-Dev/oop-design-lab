# ADR-004: TypeScript Toolchain for All Labs

- Status: Accepted
- Date: 2026-12-07
- Supersedes: ADR-001

## Context

The repository will contain many small, independent labs. Without one recorded toolchain, examples could target different runtime or test-framework versions, which makes shared guidance unreliable. The worked-example language for the labs is TypeScript, chosen because it is the learner's target language; the OOP and LLD ideas themselves are language-independent and can be learned in any object-oriented language. The environment used for the first lab observed Node.js `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, and Vitest `^5.1.2`, with exact versions pinned per lab in `package-lock.json`.

## Decision

- Use Node.js with npm as the runtime and package manager.
- Use TypeScript with `"strict": true` in every lab.
- Use Vitest as the single test framework across all labs.
- Keep examples framework-free unless the lesson is specifically about an integration boundary.
- Each lab is an independent package with its own `package.json` and lockfile.
- Record a different runtime or test framework here if the learning environment changes.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| The previous toolchain (ADR-001) | Superseded by the learner's decision to use TypeScript as the worked-example language |
| Two worked-example languages side by side | Doubles authoring and maintenance for every lesson; the concepts are language-independent |
| Jest | Works well, but Vitest is faster, native to ES modules, and has a compatible API for these small labs |
| No test framework | The method requires tests that prove observable behavior |

## Consequences

- Examples are reproducible with `npm install`, `npm test`, and `npm run typecheck` in each lab.
- A learner without Node.js must install it or revisit this ADR.
- Strict-mode typing, `readonly`, and run-time `#private` fields become part of the shared convention (see the TypeScript guidelines).
- ADR-001 is superseded and kept only as a pointer to this decision.

## Related ADRs

- ADR-002 (independent labs)
- Supersedes ADR-001
