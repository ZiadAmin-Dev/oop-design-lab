# Diagram 02 — Payroll Dispatch (Sequence)

**Question this diagram answers:** who sends what to whom when payroll
runs over a mixed roster — and where is the kind-switch? (There is none.)

```mermaid
sequenceDiagram
    autonumber
    actor Payroll as Payroll run
    participant Service as service (PayrollService)
    participant Employee as each employee (Employee)

    Payroll->>Service: totalMonthlyPayroll()
    loop every employee in the roster
        Service->>Employee: monthlyPay()
        Employee-->>Service: amount (own rule)
    end
    Service-->>Payroll: grand total
```

**Read it as:** one call shape, three behaviors. The service depends only
on the base promise ("monthlyPay() returns a finite amount ≥ 0, stable
until state changes"); each subtype honors it by its own arithmetic.
The tests restate that promise as assertions — finite, non-negative,
repeatable — for every subtype through base references: that loop *is*
LSP checking, made executable.

**Back to the lesson:** [Lesson §3 — payroll through the base contract](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
