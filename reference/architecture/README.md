# Architecture Reference

Quick reference for **[Software Architecture & Design Boundaries](../../learning-path/09-software-architecture-and-boundaries/README.md)**.

## Pages

| Page | Use it for |
|---|---|
| [Layers and the dependency rule](./layers-and-dependency-rule.md) | What belongs in each layer and which way dependencies point |
| [Backend patterns](./backend-patterns.md) | Controller, Service Layer, Repository, Unit of Work, DTO, and mapping |
| [Architectural styles](./architectural-styles.md) | Layered, Hexagonal, Clean, and Onion compared |

## Core idea

Architecture is about **boundaries and dependency direction**: which code is allowed to know about which other code. Business rules should not depend on frameworks, databases, or delivery mechanisms.

## Related

- [Architecture module](../../learning-path/09-software-architecture-and-boundaries/README.md)
- [Dependency Management & DI](../../learning-path/04-dependency-management-and-di/README.md)
