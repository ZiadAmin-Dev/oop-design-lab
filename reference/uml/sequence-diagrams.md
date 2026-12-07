# Sequence Diagram Notation

Use a sequence diagram to answer: *who sends what to whom, in what order, and what comes back?*

## Example: placing an order

```mermaid
sequenceDiagram
    actor User
    participant S as OrderService
    participant I as Inventory
    participant P as Payment

    User->>S: PlaceOrder(cmd)
    S->>I: Reserve(item, qty)
    alt stock available
        I-->>S: Reservation
        S->>P: Charge(amount)
        P-->>S: PaymentResult
        S-->>User: OrderConfirmed
    else out of stock
        I-->>S: Rejected
        S-->>User: Rejected(reason)
    end
    Note over S,I: Inventory is called through an interface
```

**In plain English:** the user calls the application service. The service asks inventory to reserve stock. If stock is available it charges payment and confirms the order; otherwise it returns a rejection. Inventory is reached through a contract, so the service does not depend on storage details.

## Core elements

| Mermaid syntax | Meaning |
|---|---|
| `actor User` | An external actor |
| `participant S as OrderService` | A named participant with a short alias |
| `User->>S: message` | Synchronous call, solid arrow |
| `S-->>User: result` | Return message, dashed arrow |
| `User-)-S: event` | Asynchronous message, open arrowhead |
| `activate S` / `deactivate S` | Activation bar: the participant is busy |
| `S->>S: self call` | Self-call on the same lifeline |
| `Note over A,B: text` | Explanation attached to participants |

## Fragments

| Fragment | Meaning |
|---|---|
| `alt ... else ... end` | Alternative branches, like `if / else` |
| `opt ... end` | Optional branch, like `if` without else |
| `loop ... end` | Repeated messages |
| `par ... and ... end` | Parallel messages |
| `break ... end` | Abort the remaining interaction |

## Common mistakes

- Putting business logic in the diagram instead of in objects.
- Showing every internal helper call.
- Mixing successful and failure flows without `alt`.
- Using a sequence diagram to describe class structure — use a class diagram instead.

## Related

- [Sequence diagrams lesson](../../learning-path/07-uml-and-diagrams/03-sequence-diagrams/README.md)
- [Object collaboration](../../learning-path/01-object-oriented-design/05-object-collaboration/README.md)
