# Diagram 02 — Adding an Item, Step by Step (Sequence)

**Question this diagram answers:** who sends what to whom, in what order,
and what comes back — for one `addItem` call, success and rejection.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Cart as cart (ShoppingCart)

    User->>Cart: addItem("Pen", 2.5, 2)
    alt valid name, finite price >= 0, whole quantity > 0
        Cart->>Cart: insert line, or merge quantity if same name and price
        Cart-->>User: returns normally
    else invalid input, or same name at a different price
        Cart-->>User: throws Error or RangeError
        Note over Cart: cart is unchanged
    end
```

**Read it as:** the user sends one message, `addItem(...)`, to one cart.
On the happy road the cart updates its hidden lines and returns normally.
On the rejection road it throws before changing anything — the cart is
exactly as it was. Callers never touch the line list themselves; they
*tell* the cart what to do, and the cart protects its own invariants.

**Back to the lesson:** [Lesson §3 — behavior](../README.md#3-small-typescript-example)
and [§6 — tests](../README.md#6-tests), where both roads are proven by
`shopping-cart.test.ts`. Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
