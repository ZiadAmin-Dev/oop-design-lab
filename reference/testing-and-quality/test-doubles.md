# Test Doubles

| Double | What it is | Use it when | Risk |
|---|---|---|---|
| Dummy | Placeholder object never used | A method needs a parameter but the test does not care about it | Hiding a dependency that actually matters |
| Stub | Returns prepared answers | The test needs a fixed result from a dependency | Too many stubs make the test hard to read |
| Fake | Working implementation, simplified | Stateful behavior must be exercised, e.g. in-memory repository | Fake diverges from the real implementation |
| Mock | Records calls and checks expectations | Verifying collaboration with an external boundary | Over-mocking locks down implementation details |
| Spy | Wraps a real object and records calls | You want real behavior plus observation | Extra complexity for a simple assertion |

## Choosing a double

1. Can I use the real object cheaply? Use it.
2. Do I only need a fixed answer? Use a Stub.
3. Do I need realistic stateful behavior? Use a Fake.
4. Do I need to verify a boundary call? Use a Mock or Spy.
5. Is the dependency my own domain object? Prefer the real object — mocking it usually means the design is too coupled.

## Warning signs

- A test asserts that five internal methods were called in order.
- Production code has an interface used by exactly one test mock.
- Changing a method name breaks many tests but no behavior.
- A fake implements only part of the contract and passes by accident.

## Test naming used here

Vitest `describe`/`it` blocks written as behavior sentences, for example `it('rejects a null line')`. Arrange–Act–Assert, one behavior per test.

## Related

- [Test doubles lesson](../../learning-path/08-testing-refactoring-and-quality/02-test-doubles/README.md)
- [Design for testability](../../learning-path/08-testing-refactoring-and-quality/03-design-for-testability/README.md)
