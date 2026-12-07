# Testing & Quality Reference

Quick lookup for **[Testing, Refactoring & Code Quality](../../learning-path/08-testing-refactoring-and-quality/README.md)**.

## Pages

| Page | Use it for |
|---|---|
| [Test doubles](./test-doubles.md) | Choosing Dummy, Stub, Fake, Mock, or Spy |
| [Code smells and refactorings](./code-smells-and-refactorings.md) | Mapping a smell to a behavior-preserving change |
| [Test design checklist](./test-design-checklist.md) | Deciding what to test and how to keep tests useful |

## Core rule

Tests prove **observable behavior** through the public API. A test that depends on private implementation details makes refactoring harder, not safer.

## Related

- [Testing module](../../learning-path/08-testing-refactoring-and-quality/README.md)
- [Design review template](../../docs/templates/design-review-template.md)
