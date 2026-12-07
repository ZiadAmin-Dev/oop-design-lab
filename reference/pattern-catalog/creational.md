# Creational Patterns

Creational patterns separate **what is created** from **who creates it** or **how it is assembled**.

| Pattern | Intent | Use when | Avoid when | TypeScript shape |
|---|---|---|---|---|
| Factory Method | Let a subclass decide which product to create | The creator knows when to create but not which concrete type | One constructor with no variation | `abstract Create()` overridden in subclasses |
| Abstract Factory | Create families of related objects | Products must be consistent as a set | Only one product varies | Interface with several `Create...` methods |
| Builder | Construct a complex object step by step | Many optional fields, or construction must be validated in order | A simple object with three fields | Fluent methods and a `Build()` that checks invariants |
| Prototype | Copy an existing object instead of rebuilding it | Creation is expensive or configuration is cloned | Objects hold live resources or identity | `ICloneable`-style method, or a copy constructor and records |
| Singleton | One instance for the whole process | A single shared resource is genuinely required | You only want convenient global access | Private constructor plus one static instance |

## Decisions to record

- **Factory Method vs Abstract Factory:** one product vs a family of products.
- **Builder vs many constructors:** readability and rule enforcement vs extra code.
- **Prototype vs copy constructor:** a deep copy policy must be explicit.
- **Singleton trade-off:** global state makes tests order-dependent and hides dependencies. Prefer injecting the instance.

## Lessons

- [Factory Method](../../learning-path/05-design-patterns/creational/factory-method/README.md)
- [Abstract Factory](../../learning-path/05-design-patterns/creational/abstract-factory/README.md)
- [Builder](../../learning-path/05-design-patterns/creational/builder/README.md)
- [Prototype](../../learning-path/05-design-patterns/creational/prototype/README.md)
- [Singleton](../../learning-path/05-design-patterns/creational/singleton/README.md)
