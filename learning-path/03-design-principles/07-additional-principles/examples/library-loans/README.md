# Example: Library Loans — Additional Principles

A small, self-contained lab for
[Stage 3, Lesson 07 — Additional Principles](../../README.md). One loan
desk where eight principles either show up in the code or are
deliberately refused.

## Run it

From this folder (`examples/library-loans/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **15 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/book.ts` | Facts only (isbn/title); no loan rules, no subclasses |
| `src/loan-policy.ts` | `LoanPolicy` contract + standard/reference policies (composition) |
| `src/loan.ts` | Lifecycle: due day, least-surprise renewal, return, overdue |
| `src/book-repository.ts` | `BookRepository` contract + in-memory implementation |
| `src/loan-notifier.ts` | `LoanNotifier` contract + log implementation |
| `src/loan-service.ts` | Coordinator: sequencing + one-active-loan rule only |
| `src/validation.ts` | The one home for the shared guards (DRY, applied once) |
| `tests/library-loans.test.ts` | Principle proofs: swaps, chains, refusals, sequencing |

## What to notice, principle by principle

1. **Composition** — loan kind is a composed `LoanPolicy`, not a
   `ReferenceBook` subclass; `Book` never learns about loans.
2. **Program to an Interface** — `LoanService` news up no repository or
   notifier; literal fakes drive it unchanged in the tests.
3. **Least Knowledge** — callers ask `loan.bookTitle()` / `loan.isbn()`;
   nobody chains `loan.book.title` or reaches into the policy.
4. **DRY** — one blank-text guard and one day guard, reused everywhere.
5. **KISS/YAGNI** — no fines, no email channels, no multi-copy stock:
   named absences, not oversights (see the lesson, §2.10).
6. **Separation of Concerns** — storage, terms, lifecycle, telling, and
   sequencing each live in exactly one place.
7. **Least Surprise** — `renewOn` extends the *current* due day, only
   before it; refusals happen before any notification.

## Try this before reading the tests

Predict, then run:

1. `renewOn(10)` on a loan due day 14 — new due day 24 or 28?
2. Lend the same ISBN twice — what throws, and what does the notifier log?
3. Swap the repository for a literal fake — which files edit? (Target: none.)
4. Where would a “fine owed” feature attach? Which single new concern
   would it be — and why is it absent here?

## Honest limits of this lab

- Day numbers stand in for real dates; money/fines are out of scope by
  design (YAGNI), not by accident.
- One active loan per catalogued book; multiple copies would change the
  repository/service rules deliberately (a design conversation, Stage 6+).
- Storage and notification are in-memory teaching stand-ins behind
  contracts; real boundaries arrive in Stages 9–10.
