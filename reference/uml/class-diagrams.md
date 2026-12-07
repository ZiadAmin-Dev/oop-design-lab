# Class Diagram Notation

Use a class diagram to answer: *what objects exist, what do they know, what do they do, and how are they connected?*

## Example: an order model

```mermaid
classDiagram
    class Order {
        -Guid id
        -List~OrderLine~ lines
        +Add(line) void
        +Total() decimal
    }
    class OrderLine {
        -Money price
        -int quantity
    }
    class IPayment {
        <<interface>>
        +Pay(amount) bool
    }
    class CreditCardPayment {
        +Pay(amount) bool
    }

    Order "1" *-- "1..*" OrderLine
    Order ..> IPayment : uses
    IPayment <|.. CreditCardPayment
```

**In plain English:** one `Order` owns one or more `OrderLine` objects, and those lines have no life outside the order. The order uses an `IPayment` contract, and `CreditCardPayment` is one implementation of it. The order does not know the concrete payment class.

## Class box

A class box has three compartments: name, attributes, and operations.

| Syntax in Mermaid | Meaning |
|---|---|
| `class Order { ... }` | A class |
| `-Guid id` | Private attribute |
| `+Add(line) void` | Public operation returning `void` |
| `<<interface>>` | Interface stereotype |
| `<<abstract>>` | Abstract class stereotype |
| `List~OrderLine~` | Generic type `List<OrderLine>` |

Visibility markers: `+` public, `-` private, `#` protected, `~` internal. An abstract class name is shown in italics in rendered diagrams.

## Relationships

| Mermaid syntax | Meaning | Design hint |
|---|---|---|
| `A --> B` | Association — A knows B | Add a label when the verb matters |
| `A ..> B` | Dependency — A uses B temporarily | Parameter or local variable, not a field |
| `A o-- B` | Aggregation — whole/part, independent lifetime | The part can outlive the whole |
| `A *-- B` | Composition — whole owns part | The part dies with the whole |
| `A <|-- B` | Generalization — B inherits from A | B must be a behavioral subtype |
| `A <|.. B` | Realization — B implements interface A | Contract implementation |
| `"1"`, `"1..*"`, `"*"` | Multiplicity at an end | A real rule, not decoration |

## Common mistakes

- Showing every property, including framework-generated ones.
- Drawing composition when the part is shared elsewhere.
- Using inheritance to reuse code rather than to substitute behavior.
- Omitting multiplicity when it is a business rule.

## Related

- [Class diagrams lesson](../../learning-path/07-uml-and-diagrams/02-class-diagrams/README.md)
- [Relationships module](../../learning-path/02-relationships-and-dependencies/README.md)
