# Diagram 03 — Tight vs. Loose Coupling (Flowchart)

**Question this diagram answers:** what does each coupling kind *look*
like structurally, and what change does each one force? Read the two
halves separately; each caption says what changed.

**Tight: the coordinator depends on concrete mechanisms everywhere.**

```mermaid
flowchart TB
    ServiceA["BillingService v1"]
    Vat["VatTaxPolicy<br/>(concrete)"]
    Plain["PlainTextFormatter<br/>(concrete)"]
    Smtp["SmtpSender<br/>(concrete)"]
    NewTax["new tax rule<br/>= edit service"]
    NewFormat["new format<br/>= edit service"]
    NewDelivery["new delivery<br/>= edit service"]
    ServiceA --> Vat
    ServiceA --> Plain
    ServiceA --> Smtp
    NewTax --> Vat
    NewFormat --> Plain
    NewDelivery --> Smtp
```

Caption: change any mechanism and the coordinator is edited, rebuilt,
and retested against real mechanisms. Tests need real email-shaped
objects; the ripple map is the whole diagram.

**Loose: the coordinator depends on contracts; mechanisms swap behind them.**

```mermaid
flowchart TB
    ServiceB["BillingService v2"]
    TaxC["TaxPolicy<br/>(contract)"]
    FmtC["InvoiceFormatter<br/>(contract)"]
    SendC["InvoiceSender<br/>(contract)"]
    Swap["swap any implementation<br/>service untouched"]
    ServiceB --> TaxC
    ServiceB --> FmtC
    ServiceB --> SendC
    Swap --> TaxC
    Swap --> FmtC
    Swap --> SendC
```

Caption: the coordinator's dependencies are three small promises.
Tax, format, and delivery each evolve behind their own contract, and
test fakes slot in without touching the service. Same workflow,
structurally different change cost.

**Back to the lesson:** [Lesson §2 — coupling kinds](../README.md#2-concept-explanation).
