# Diagram 02 — One Lend (Sequence)

**Question this diagram answers:** who sends what to whom when the desk
lends one book — and where do the refusals happen relative to the
announcement?

```mermaid
sequenceDiagram
    autonumber
    actor Borrower as borrower / desk caller
    participant Service as LoanService
    participant Repo as repository (BookRepository)
    participant Loan as loan (Loan + LoanPolicy)
    participant Notifier as notifier (LoanNotifier)

    Borrower->>Service: lend(isbn, borrower, startDay, policy)
    Service->>Repo: findByIsbn(isbn)
    Repo-->>Service: book or undefined
    alt unknown ISBN or already out on loan
        Service-->>Borrower: throws, notifier hears nothing
    else book available
        Service->>Loan: new Loan(book, borrower, startDay, policy)
        Note over Loan: dueDay = startDay + policy.loanDays()
        Service->>Notifier: notify("Loaned ... until day N")
        Service-->>Borrower: the loan
    end
```

**Read it as:** one coordinator sequencing four smaller responsibilities.
Refusals are decided *before* the announcement (least surprise): a failed
lend never produces a “Loaned …” message. The policy object answers the
terms questions; the service never computes days itself, and the
repository/notifier can be swapped without this picture changing.

**Back to the lesson:** [Lesson §3 — the small example](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
