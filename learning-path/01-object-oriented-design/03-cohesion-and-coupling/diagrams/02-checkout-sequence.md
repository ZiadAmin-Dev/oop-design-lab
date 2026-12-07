# Diagram 02 — Checkout Across Loose Collaborators (Sequence)

**Question this diagram answers:** who sends what to whom, in what order,
during `BillingService.checkout` — and who is *not* involved?

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Service as service (BillingService)
    participant Invoice as invoice (Invoice)
    participant Policy as taxPolicy
    participant Formatter as formatter
    participant Sender as sender

    User->>Service: checkout(invoice)
    Service->>Invoice: lineCount, subtotal
    Invoice-->>Service: values
    alt invoice empty
        Service-->>User: throws Error, nobody else is asked
    else invoice has lines
        Service->>Policy: taxFor(subtotal)
        Policy-->>Service: tax amount
        Service->>Formatter: format(invoice, tax, total)
        Formatter->>Invoice: lines (copies)
        Invoice-->>Formatter: line snapshots
        Formatter-->>Service: receipt text
        Service->>Sender: send(receipt)
        Service-->>User: receipt text
    end
```

**Read it as:** the service orchestrates four contract holders and owns
no tax, formatting, or delivery knowledge. The formatter asks the
invoice for copy-out lines; the invoice never hears about tax or
receipts. Replace any participant with a fake implementing the same
contract and this picture — and the service code — is unchanged.

**Back to the lesson:** [Lesson §3 — loosely coupled checkout](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
