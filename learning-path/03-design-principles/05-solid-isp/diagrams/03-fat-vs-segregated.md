# Diagram 03 — Fat Interface vs. Segregated Roles (Flowchart)

**Question this diagram answers:** what does each contract shape force
implementers and clients to carry? Read the two halves separately;
each caption names the forced cost.

**Fat interface: everyone signs for everything.**

```mermaid
flowchart TB
    Fat["OfficeDevice<br/>print + scan + fax + copy"]
    Basic["BasicPrinter<br/>must stub scan/fax/copy<br/>or throw at runtime"]
    Client["printing client<br/>depends on all 4 methods"]
    AllInOne["AllInOnePrinter<br/>implements all 4 honestly"]
    Basic --> Fat
    AllInOne --> Fat
    Client --> Fat
```

Caption: the simple printer is punished for the interface's size —
either lying stubs (`throw "not supported"`: a §LSP-flavored surprise)
or empty no-ops clients cannot distinguish from success. Adding fax
to the contract edits *every* implementer and every client rebuild.

**Segregated roles: each client signs for one job.**

```mermaid
flowchart TB
    PrintRole["Printable<br/>print only"]
    ScanRole["Scannable<br/>scan only"]
    FaxRole["Faxable<br/>fax only"]
    CopyRole["Copyable<br/>copy only"]
    Basic["BasicPrinter<br/>Printable only"]
    AllInOne["AllInOnePrinter<br/>all four roles"]
    Basic --> PrintRole
    AllInOne --> PrintRole
    AllInOne --> ScanRole
    AllInOne --> FaxRole
    AllInOne --> CopyRole
```

Caption: implements nothing you cannot do; clients depend on exactly
the role they call. New capabilities are new small contracts —
existing implementers and clients are untouched.

**Back to the lesson:** [Lesson §2 — fat contracts and their costs](../README.md#2-concept-explanation).
