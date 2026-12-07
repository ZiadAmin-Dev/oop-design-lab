# Diagram 02 — Withdrawing, Step by Step (Sequence)

**Question this diagram answers:** who sends what to whom, in what order,
and what comes back — for one `withdraw` call, success and failure.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Account as saraAccount (BankAccount)

    User->>Account: withdraw(40)
    alt amount <= balance
        Account->>Account: balance = balance - 40
        Account-->>User: returns normally (balance is now 60)
    else amount > balance
        Account-->>User: throws Error — Insufficient funds
        Note over Account: balance is unchanged
    end
```

**Read it as:** the user sends one message, `withdraw(40)`, to one object,
`saraAccount`. Two roads are possible. On the happy road the account changes
its own balance and returns normally. On the failure road it throws an
`Error` and changes nothing — a failed withdrawal never leaves a
half-updated balance. The same shape protects `deposit` (its failure road is
a `RangeError` for a non-finite or non-positive amount).

**Back to the lesson:** [Lesson §3 — behavior](../README.md#3-small-typescript-example)
and [§6 — tests](../README.md#6-tests), where both roads are proven by
`bank-account.test.ts`. Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
