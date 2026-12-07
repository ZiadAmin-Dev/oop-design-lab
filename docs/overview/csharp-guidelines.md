# C# Learning Guidelines

The toolchain decision is recorded in [ADR-001](../design-decisions/ADR-001-csharp-toolchain.md).

## Toolchain

- SDK: **.NET 10** (`10.0.303` observed when the decision was made).
- Test framework: **xUnit**, used consistently in every lab.
- Project layout: implementation and test projects per lab; see [ADR-002](../design-decisions/ADR-002-independent-labs.md).

## Language rules

- Enable nullable reference types in every project.
- Use `private` by default and expose the smallest useful public API.
- Prefer immutable value objects where they make domain rules clearer.
- Use `interface` for a meaningful contract and `abstract class` when shared state or a fixed workflow is justified.
- Use inheritance only when the subtype can safely stand in for the base type.
- Validate invariants in constructors and state-changing methods, so invalid objects cannot exist.
- Keep examples framework-free unless a lesson requires a framework boundary.
- Avoid advanced language features when they hide the concept being taught.

## Naming and tests

- Use explicit domain names from the ubiquitous language, not generic names like `Manager` or `Helper`.
- Name tests `MethodName_Scenario_ExpectedResult`.
- Assert observable behavior through public APIs, not private implementation details.

## Note

These are learning conventions, not a style guide to enforce mechanically. If a rule obscures the lesson, explain the exception in that lab's `design-decisions/` folder.
