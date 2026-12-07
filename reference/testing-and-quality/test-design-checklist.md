# Test Design Checklist

Use before calling a lab complete.

## What to test

- [ ] Public behavior that the outside world can observe.
- [ ] The normal success path for each important use case.
- [ ] Invalid input and rejected state transitions.
- [ ] Boundary values: empty, zero, one, maximum, null where allowed.
- [ ] Invariants: can an invalid object be created or reached?
- [ ] Collaboration at a real boundary, using a double only when needed.
- [ ] At least one case that would break if the design rule were removed.

## How to write it

- [ ] Name: `MethodName_Scenario_ExpectedResult`.
- [ ] Arrange–Act–Assert with one clear behavior per test.
- [ ] Assert on results and state, not on internal call order.
- [ ] No test of private methods.
- [ ] No assertion that merely repeats the implementation.
- [ ] Failure message makes the broken rule obvious.

## How to keep tests useful

- [ ] A small design change does not require rewriting many tests.
- [ ] Doubles reflect the real contract.
- [ ] Tests do not share mutable state between each other.
- [ ] No test depends on execution order.
- [ ] Domain rules are tested without database, UI, or network.

## Design feedback from tests

If a simple behavior needs five stubs, ask whether the object has too many dependencies. If a test must construct an object in an impossible state, the constructor may be too permissive. Tests are a design review tool, not only a verification tool.

## Related

- [Testing fundamentals](../../learning-path/08-testing-refactoring-and-quality/01-testing-fundamentals/README.md)
- [Design review template](../../docs/templates/design-review-template.md)
