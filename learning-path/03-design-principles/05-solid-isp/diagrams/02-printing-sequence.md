# Diagram 02 — Printing Through One Role (Sequence)

**Question this diagram answers:** who sends what to whom when a document
is printed — and which capabilities are never mentioned?

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Service as service (PrintingService)
    participant Printer as printer (Printable)

    User->>Service: printDocument("Memo")
    Service->>Service: document non-blank?
    alt blank document
        Service-->>User: throws Error, printer never asked
    else valid document
        Service->>Printer: print("Memo")
        Printer-->>Service: "PRINTED: Memo"
        Service-->>User: "PRINTED: Memo"
    end
    Note over Service,Printer: scan / fax / copy never appear here
```

**Read it as:** one role, one message, one honest collaborator. The
service's dependency surface is exactly `Printable.print` — a basic
printer satisfies it completely, with no stub scanning or faxing
methods pretending otherwise (the §1 disease). Swap in an all-in-one
through the same `Printable` reference and this picture is unchanged.

**Back to the lesson:** [Lesson §3 — role-only clients](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
