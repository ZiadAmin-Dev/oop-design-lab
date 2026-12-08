# Diagram 02 — Placing an Order Through the Controller (Sequence)

**Question this diagram answers:** who sends what to whom when one order
is placed — and which GRASP responsibilities fire in which order?

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant Controller as controller (PlaceOrderService)
    participant Order as order (Order)
    participant Payment as paymentProvider
    participant Repository as repository
    participant Formatter as formatter

    Customer->>Controller: placeOrder(order)
    Controller->>Order: assertCanBePlaced()
    alt not placeable
        Order-->>Controller: throws Error
        Controller-->>Customer: error, nobody else is asked
    else placeable
        Controller->>Payment: charge(order.subtotal, customer)
        Payment-->>Controller: payment receipt
        Controller->>Order: place()
        Order-->>Controller: placed
        Controller->>Repository: save(order)
        Controller->>Formatter: format(order, paymentReceipt)
        Formatter-->>Controller: receipt text
        Controller-->>Customer: receipt text
    end
```

**Read it as:** the Controller (GRASP) handles the system event and
sequences experts: the order asserts its own placeability, the payment
provider charges, the order commits, storage/formatting happen behind
their contracts. Swap the payment provider or formatter and every arrow
in this picture is unchanged — Protected Variations protecting the flow.

**Back to the lesson:** [Lesson §3 — the controller's sequence](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
