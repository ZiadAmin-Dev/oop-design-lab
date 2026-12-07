# ADR-001: C# Toolchain for All Labs

- Status: Accepted
- Date: 2026-12-07

## Context

The repository will contain many small, independent C# labs. Without one recorded toolchain, examples could target different SDK versions or test frameworks, which makes shared guidance unreliable. The current environment has .NET SDK `10.0.303` installed. The C# guidelines already name xUnit as the intended test framework but ask for a recorded choice. C# is the default worked-example language; OOP and LLD ideas themselves are language-independent and can be learned in any object-oriented language.

## Decision

- Use the .NET 10 SDK; record `10.0.303` as the version observed when this decision was made.
- Enable nullable reference types in every project.
- Use xUnit as the single test framework across all labs.
- Keep examples framework-free unless the lesson is specifically about an integration boundary.
- Record a different SDK or test framework here if the learning environment changes.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Older LTS SDK | Not present in the learning environment; would add setup friction. |
| NUnit or MSTest | No advantage for these labs; one framework keeps examples comparable. |
| No test framework | The method requires tests that prove observable behavior. |

## Consequences

- Examples are reproducible in the current environment.
- A learner with an older SDK must install .NET 10 or revisit this ADR.
- xUnit naming and structure become part of the shared convention.
