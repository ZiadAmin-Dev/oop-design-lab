# SOLID Quick Reference

SOLID describes five design pressures. Apply a principle when its smell is present; applying all five everywhere produces overengineering.

| Principle | Plain meaning | Smell that suggests it | Cost / caution |
|---|---|---|---|
| **S**RP — Single Responsibility | One reason to change | A class with methods serving unrelated actors | Too many tiny classes if taken as "one method per class" |
| **O**CP — Open/Closed | Extend behavior without editing stable code | Every new variant adds another `if`/`switch` | An abstraction added before a real second variant |
| **L**SP — Liskov Substitution | A subtype must work wherever its base type is used | Downcasts, `NotSupportedException`, ignored base rules | Requires clear preconditions, postconditions, and invariants |
| **I**SP — Interface Segregation | Clients depend only on methods they use | Interfaces with empty or throwing implementations | Too many interfaces if roles are not real |
| **D**IP — Dependency Inversion | Both high- and low-level code depend on abstractions | Domain code `new`s infrastructure objects | A needless interface for a stable, simple dependency |

## LSP checks

For a subtype to be valid:

- Its preconditions must not be stronger than the base type's.
- Its postconditions must not be weaker.
- It must preserve base invariants.
- It must accept everything the base type accepts.

Example of a violation: `Bird.TurnOnFlyMode()` on a base class, with `Penguin` throwing `NotSupportedException`. The inheritance models a biological fact, not a behavioral subtype.

## DIP checks

- The abstraction is owned by the **policy** (the high-level need), not by the implementation.
- Dependencies point inward: domain → application → infrastructure details.
- A DI container is optional; manual constructor injection is enough for most lessons.

## Principle conflicts

| Situation | Pulling one way | Pulling the other |
|---|---|---|
| New variant might appear someday | OCP suggests an extension point | YAGNI says wait for a real variant |
| Two classes share code | DRY suggests extracting it | KISS may prefer small duplication |
| Many small interfaces | ISP | Simplicity of a single contract |

## Related

- [SRP lesson](../../learning-path/03-design-principles/02-solid-srp/README.md)
- [OCP lesson](../../learning-path/03-design-principles/03-solid-ocp/README.md)
- [LSP lesson](../../learning-path/03-design-principles/04-solid-lsp/README.md)
- [ISP lesson](../../learning-path/03-design-principles/05-solid-isp/README.md)
- [DIP lesson](../../learning-path/03-design-principles/06-solid-dip/README.md)
