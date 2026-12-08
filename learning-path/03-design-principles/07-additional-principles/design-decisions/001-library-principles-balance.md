# Design Decision 001: Library Principles Balance for Stage 3 Lesson 07

- Status: Accepted (for this learning lab)
- Date: 2026-12-08
- Supersedes: none

## Context

Stage 3 Lesson 07 gathers the eight additional principles (Composition
over Inheritance, Program to an Interface, Least Knowledge, DRY, KISS,
YAGNI, Separation of Concerns, Least Surprise) into one lesson. The risk
is a checklist recital. A library loan desk is small enough that every
principle either earns its place in the code or is deliberately refused
(KISS/YAGNI) — and the refusals are part of the lesson.

## Decision

- Loan terms arrive by **composition**: `Loan` holds a `LoanPolicy`
  collaborator (`StandardLoanPolicy` / `ReferenceLoanPolicy`); `Book`
  stays facts-only, with no book-kind subclass hierarchy.
- `LoanService` is **programmed to interfaces** (`BookRepository`,
  `LoanNotifier`) and keeps only sequencing plus the one-active-loan
  rule (Separation of Concerns); lifecycle rules live inside `Loan`.
- Callers use **one-hop answers** (`loan.bookTitle()`, `loan.isbn()`)
  instead of chaining through internals (Least Knowledge).
- The duplicated knowledge — “text must not be blank”, “days are whole
  and non-negative” — has **one home** in `validation.ts` (DRY), and
  nowhere else is code factored ahead of need.
- Semantics follow **Least Surprise**: renewal extends the current due
  day, only before it, and refuses honestly otherwise.
- Deliberately absent (KISS/YAGNI): fines, email/SMS channels,
  multi-copy inventory, waitlists. Each is a named future change
  request, not a built speculation.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| `ReferenceBook extends Book` hierarchy | Loan kind is a policy that varies independently; inheritance welds terms to book facts and invites LSP strain |
| God `LoanService` (storage + notice + rules) | Every change lands in one class; sequencing and mechanisms cannot be tested or swapped separately |
| Interface for every class “because Program to an Interface” | Ceremony without a second implementation or test benefit; KISS budgets against it |
| Speculative fine/notification engine | No requirement asks for it; unbuilt simplicity beats untested generality (YAGNI) |

## Consequences

- **Gains:** each principle is visible — or visibly refused — in one
  small codebase; swaps (policy/repository/notifier/fakes) are
  assembly-only; refusal-before-notify sequencing is testable.
- **Costs / limits:** one active loan per physical book only; day
  numbers instead of real dates; in-memory stand-ins behind the
  contracts (real boundaries are Stage 9/10 material).
- **Follow-ups:** Stage 4 formalizes the assembly shown here by hand;
  Stage 8 revisits DRY/KISS tensions during refactoring practice.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/library-loans/README.md](../examples/library-loans/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
