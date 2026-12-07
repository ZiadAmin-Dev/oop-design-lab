# Backend Patterns

Names you will meet at the application and infrastructure boundary. These are **roles**, not mandatory classes.

| Pattern | Role | Use when | Risk |
|---|---|---|---|
| Controller / Endpoint | Translate an external request into a use case call | At the delivery boundary | Business logic leaking into it |
| Service Layer | Coordinate a use case | A flow spans several domain objects | Becoming a God Service with all the rules |
| Repository | Load and save aggregates through a contract | Domain needs persistence without knowing the database | Exposing query details through the interface |
| Unit of Work | Commit several changes as one transaction | Multiple aggregates must change together | Hiding transaction scope from callers |
| Data Mapper | Move data between domain objects and storage | Domain model differs from the database schema | Extra mapping code for trivial cases |
| Active Record | Object owns its persistence | Simple CRUD with a near 1:1 table model | Coupling domain rules to the database |
| DTO | Carry data across a boundary | You must shape input/output without exposing domain objects | Duplicating the whole domain model |
| DI Container | Build object graphs from registrations | Many dependencies need centralized wiring | Hiding dependencies behind magic registration |
| Composition Root | One place where objects are constructed | Always, once the application has more than one object | Scattering `new` across layers |

## Choosing a persistence style

- Domain model and tables look alike → Active Record is acceptable for a small lab.
- Rich domain model with invariants and aggregates → Repository plus Data Mapper.
- Domain must be framework-free → keep mapping code in Infrastructure.

## Rule of thumb

A pattern at this boundary should make a dependency easier to replace or a boundary easier to see. If it only adds indirection, leave it out.

## Related

- [Backend design patterns](../../learning-path/09-software-architecture-and-boundaries/02-backend-design-patterns/README.md)
- [Persistence boundaries](../../learning-path/10-backend-specific-design/03-persistence-boundaries/README.md)
