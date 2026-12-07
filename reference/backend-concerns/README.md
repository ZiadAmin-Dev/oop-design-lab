# Backend Concerns Reference

Quick reference for **[Backend-Specific Design](../../learning-path/10-backend-specific-design/README.md)**. These topics are introduced late in the roadmap; keep concurrency and infrastructure out of earlier lessons.

## Pages

| Page | Use it for |
|---|---|
| [Reliability and async](./reliability-and-async.md) | Idempotency, retries, timeouts, circuit breakers, Task-based work, concurrency |

## Boundary rule

Domain rules must not depend on transport, database, or network details. Errors may be translated at a boundary, but the meaning of a domain rule stays in the domain.

## Related

- [Dependency Management & DI](../../learning-path/04-dependency-management-and-di/README.md)
- [Architecture reference](../architecture/README.md)
