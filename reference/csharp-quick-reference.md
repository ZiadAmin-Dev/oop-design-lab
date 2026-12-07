# C# Quick Reference

Small reminders for the language features used in this repository. This is a syntax aid, not a design guide. If a language feature hides the concept being taught, do not use it.

## Types and contracts

| Feature | Syntax | Use it when | Avoid it when |
|---|---|---|---|
| Class | `public class Order { }` | You need state plus behavior | The type is only a small value |
| Interface | `public interface IPayment { ... }` | You need a contract with no shared state | Implementations share real state or a fixed workflow |
| Abstract class | `public abstract class Converter { }` | You need shared state or a fixed workflow skeleton | Only a capability contract is shared |
| Record | `public record Money(decimal Amount, string Currency);` | Immutable value with value equality | The object has identity or a lifecycle |
| Enum | `public enum OrderStatus { New, Paid }` | A small closed set of named values | The set changes often or carries behavior |
| Static class | `public static class Rates { }` | Pure helpers with no state | You are hiding global state or dependencies |

## Members

```csharp
public class Order
{
    private readonly List<OrderLine> _lines = new();   // private by default

    public Guid Id { get; }                              // identity, set once
    public IReadOnlyList<OrderLine> Lines => _lines;    // expose a read-only view

    public Order(Guid id) => Id = id;                    // constructor sets invariants

    public void Add(OrderLine line)
    {
        ArgumentNullException.ThrowIfNull(line);
        _lines.Add(line);
    }

    public virtual decimal Total() => _lines.Sum(l => l.Price);
}

public class DiscountOrder : Order
{
    public DiscountOrder(Guid id) : base(id) { }

    public override decimal Total() => base.Total() * 0.9m;
}
```

## Access modifiers

| Modifier | Meaning |
|---|---|
| `private` | Inside the class only. Default choice. |
| `protected` | Class and subclasses. Use sparingly; it widens the subclass contract. |
| `internal` | Same assembly. Useful for implementation details. |
| `public` | Everyone. Part of the public contract; keep it small. |
| `file` | Only this source file. Rarely needed in learning examples. |

## Polymorphism reminders

- `virtual` on the base member, `override` in the subtype.
- `abstract` forces subclasses to implement the member.
- `sealed override` stops further overriding.
- An upcast (`Order o = discountOrder`) is safe. A downcast is a design smell unless guarded.
- A subtype must be usable everywhere the base type is expected (Liskov Substitution).

## Nullable and invariants

```csharp
public class Customer
{
    public string Name { get; }          // non-null: must be set by constructor

    public Customer(string name)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        Name = name;
    }

    public string? Note { get; set; }    // intentionally optional
}
```

- Enable nullable reference types in every project.
- Validate in the constructor and in methods that change state, so invalid objects cannot exist.
- Prefer returning `IReadOnlyList<T>` over exposing a mutable `List<T>`.

## Modern C# used in this repository

| Feature | Notes |
|---|---|
| Target-typed `new()` | `private readonly List<T> _items = new();` |
| Primary constructors | Use only when it does not obscure the design; avoid in early lessons. |
| `record` / `record struct` | Good for value objects with equality by value. |
| Pattern matching | Useful for state transitions; introduce only after the concept is clear. |
| `required` members | Can express invariants, but constructors are clearer in most lessons. |

Current SDK recorded in this repository: **.NET 10 (`10.0.303`)**. Keep examples framework-free unless the lesson is about a boundary.

## Related

- [C# learning guidelines](../docs/overview/csharp-guidelines.md)
- [OOP Foundations](../learning-path/00-oop-foundations/README.md)
- [LSP and ISP quick reference](./design-principles/solid.md)
