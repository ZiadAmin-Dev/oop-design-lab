# Layers and the Dependency Rule

## The four layers

| Layer | Responsibility | May depend on |
|---|---|---|
| Presentation / Delivery | HTTP endpoints, CLI, UI. Translates input and output. | Application |
| Application | Use case coordination. Loads objects, calls domain behavior, returns results. | Domain, abstractions of infrastructure |
| Domain | Entities, value objects, domain services, invariants, rules. | Nothing outer |
| Infrastructure | Database, external APIs, file system, frameworks. | Domain contracts (implements them) |

Dependencies point **inward**. Outer layers may reference inner layers; inner layers must not reference outer layers.

## Common leaks

- Domain entity with a database attribute or a JSON annotation.
- Application service constructing a concrete repository with `new`.
- Domain object calling an external API directly.
- Presentation objects passed into domain methods.

Each leak makes the rule harder to test and the business rules harder to reuse.

## TypeScript organization hint

Use one project or folder per layer. Put interfaces for infrastructure needs in the **application or domain** layer; implement them in **infrastructure**. Compose everything at one entry point — the **Composition Root**.

```text
src/
  MyApp.Domain/          no framework packages
  MyApp.Application/     use cases, repository interfaces
  MyApp.Infrastructure/  implements application interfaces
  MyApp.Api/             controllers, composition root
```

## When to keep it simpler

A small learning example may use one project with folders. Introduce separate projects when the dependency rule becomes hard to enforce, not because an architecture diagram has four boxes.

## Related

- [Layered application structure](../../learning-path/09-software-architecture-and-boundaries/01-layered-application-structure/README.md)
- [Composition Root](./backend-patterns.md)
