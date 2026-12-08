# Diagram 02 — One Repair (Sequence)

**Question this diagram answers:** how do the three injected forms show
up during one booking — and where does the optional logger attach in
time?

```mermaid
sequenceDiagram
    autonumber
    actor Customer as customer / caller
    participant Root as Composition Root
    participant Desk as RepairDesk
    participant Scanner as scanner (constructor)
    participant Stock as parts stock (constructor)
    participant Payment as payment gateway (per-call)
    participant Printer as invoice printer (constructor)
    participant Audit as audit logger (property, optional)

    Root->>Desk: new RepairDesk(parts, scanner, printer)
    Root->>Desk: setAuditLogger(logger) — property injection
    Customer->>Desk: bookRepair(bike, fault, part, qty, cents, payment)
    Desk->>Scanner: diagnose(faultCode)
    alt unknown fault
        Desk-->>Customer: throws — payment/stock/printer untouched
    else known fault
        Desk->>Stock: available(part)
        alt short parts
            Desk-->>Customer: throws — never charged
        else in stock
            Desk->>Payment: charge(cents) — this job's own gateway
            alt declined
                Desk-->>Customer: throws — nothing reserved/printed/audited
            else paid
                Desk->>Stock: reserve(part, qty)
                Desk->>Printer: print(invoice)
                opt audit logger attached
                    Desk->>Audit: log("BOOKED …")
                end
                Desk-->>Customer: invoice text
            end
        end
    end
```

**Read it as:** constructor-injected collaborators exist before the
first call (assembly order); the property-injected logger arrives
after construction and may legitimately be absent; the payment
gateway exists only as this call's argument. Three forms, three
different lifetimes — the diagram's timing is the lesson.

**Back to the lesson:** [Lesson §3 — the small example](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
