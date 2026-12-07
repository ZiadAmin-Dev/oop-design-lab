# Domain Modeling & DDD Reference

Quick reference for **[Domain Modeling & DDD](../../learning-path/06-domain-modeling-and-ddd/README.md)**. This repository covers DDD fundamentals only; it does not attempt the full strategic and tactical methodology.

## Pages

| Page | Use it for |
|---|---|
| [Building blocks](./building-blocks.md) | Entity vs Value Object, aggregates, services, repositories, events |
| [Modeling checklist](./modeling-checklist.md) | Turning requirements into a first domain model |

## Rules of thumb

- Model **behavior and rules**, not just data tables.
- Use the language of the business in code names; do not invent a separate technical vocabulary.
- An invariant is a rule that must always hold; enforce it where the state changes.
- Add an aggregate boundary only when consistency must be atomic.
- A repository is a contract for loading and saving an aggregate, not a bag of query methods.

## Related

- [Requirements analysis lesson](../../learning-path/06-domain-modeling-and-ddd/01-requirements-analysis/README.md)
- [Case studies](../../case-studies/README.md)
