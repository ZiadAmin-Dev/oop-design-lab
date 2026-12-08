# Diagram 02 — One Order (Sequence)

**Question this diagram answers:** in what order does the counter consult
its four classified dependencies — and which refusals happen before any
side effect?

```mermaid
sequenceDiagram
    autonumber
    actor Customer as customer / caller
    participant Desk as OrderDesk (business policy)
    participant Clock as clock (external: time)
    participant Stock as stock ledger (business knowledge)
    participant Payment as payment gateway (external vendor)
    participant Printer as receipt printer (infrastructure)

    Customer->>Desk: placeOrder(item, quantity, amountCents)
    Desk->>Clock: nowMinutes()
    alt at/after cutoff (clock says closed)
        Desk-->>Customer: throws "closed" — nobody else asked
    else before cutoff
        Desk->>Stock: available(item)
        alt sold out
            Desk-->>Customer: throws — payment never charged
        else in stock
            Desk->>Payment: charge(amountCents)
            alt declined
                Desk-->>Customer: throws — stock untouched, nothing printed
            else paid
                Desk->>Stock: reserve(item, quantity)
                Desk->>Printer: print(receipt)
                Desk-->>Customer: receipt text
            end
        end
    end
```

**Read it as:** the business core sequences four differently-classified
dependencies, and every refusal is decided before the side effect it
refuses (`charge` before `reserve`; print last). Swap the vendor, the
clock source, or the printer and this picture — the policy — does not
change; only the boxes at the edges are re-wired.

**Back to the lesson:** [Lesson §3 — the small example](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
