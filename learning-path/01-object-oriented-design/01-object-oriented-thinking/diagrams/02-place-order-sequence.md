# Diagram 02 — Placing an Order (Sequence)

**Question this diagram answers:** who sends what to whom, in what order,
when a customer places an order — and where pricing knowledge lives
(not in the caller, not in the order: in its policy collaborator).

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant Order as order (Order)
    participant Policy as discountPolicy
    participant Printer as printer (ReceiptPrinter)

    Customer->>Order: addItem(latte, 2)
    Customer->>Order: addItem(croissant, 1)
    Customer->>Order: submit()
    Order-->>Customer: submitted
    Customer->>Printer: print(order)
    Printer->>Order: lines, subtotal, discount, total
    Order->>Policy: discountFor(subtotal)
    Policy-->>Order: discount amount
    Order-->>Printer: order views
    Printer-->>Customer: receipt text
```

**Read it as:** the customer talks to the order (add, submit), the order
closes itself to change, and printing is a separate collaborator which
*asks* the order for its views. When the printer asks for the discount,
the order delegates the arithmetic to its policy — the customer never
computes a total, and the order never contains pricing rules.

**Back to the lesson:** [Lesson §3 — from requirements to objects](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
