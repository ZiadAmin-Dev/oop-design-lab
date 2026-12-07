# Pattern Catalog

**Index only.** Teaching material and implementations live in [Design Patterns](../../learning-path/05-design-patterns/README.md). A pattern is one possible response to a design pressure, never the starting point.

## Families

| Family | Patterns | Reference |
|---|---|---|
| Creational | Factory Method, Abstract Factory, Builder, Prototype, Singleton | [creational.md](./creational.md) |
| Structural | Adapter, Decorator, Facade, Composite, Proxy, Bridge, Flyweight | [structural.md](./structural.md) |
| Behavioral | Strategy, Observer, State, Command, Chain of Responsibility, Template Method, Iterator, Mediator, Visitor | [behavioral.md](./behavioral.md) |

Total: **21 patterns** — 5 creational, 7 structural, 9 behavioral.

## First-priority set

Study these first because they appear most often in LLD work:

1. Strategy
2. Factory Method
3. Adapter
4. Observer
5. Decorator
6. State
7. Command
8. Chain of Responsibility
9. Facade
10. Composite

The remaining patterns are surveyed after this set.

## How to read an entry

For any pattern, be able to answer:

- **Pain:** what is difficult in the current design?
- **Simplest non-pattern solution:** what works before the pattern is justified?
- **Pressure:** what change makes the simple solution fail?
- **Participants:** which roles exist?
- **TypeScript shape:** interface, abstract class, composition, or delegation?
- **Trade-off:** what does the pattern cost?
- **When not to use it:** what makes it premature here?
- **Related patterns:** what else solves a similar problem?

## Common misuse

- Adding a pattern because it is in the catalog.
- Using Singleton to share global state.
- Using Factory Method when a constructor is enough.
- Using Observer when a direct call would be clearer.
