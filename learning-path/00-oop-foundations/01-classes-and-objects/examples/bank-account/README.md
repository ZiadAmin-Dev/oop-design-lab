# Example: Bank Account — Classes and Objects

A small, self-contained lab for
[Lesson 01 — Classes and Objects](../../README.md). It is intentionally
framework-free: one class, one idea per member, tests that prove the ideas.

## Run it

From this folder (`examples/bank-account/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **25 passed, 0 failed**, and no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
exact versions are pinned in `package-lock.json`). Please re-run it
yourself — a lesson claim is only true when you have seen it pass.

## Files

| Path | What it is |
|---|---|
| `src/bank-account.ts` | The one class: identity, state, behavior, one static demo counter |
| `tests/bank-account.test.ts` | Vitest tests written as behavior sentences |
| `package.json` / `package-lock.json` | This lab's own package — independent labs, no shared workspace |
| `tsconfig.json` | Strict TypeScript settings for this lab |

## What to notice, idea by idea

1. **Class vs. object** — `BankAccount` the class never holds money; each
   `new BankAccount(...)` object holds its own balance.
2. **State + behavior together** — the "balance never goes negative" rule
   lives in `withdraw`, next to the balance it protects.
3. **Identity** — `accountNumber` is the business identity; an alias variable
   is the *same* object (test: “treats two references to the same account…”).
4. **Lifetime** — an object starts at `new` and stays reachable through its
   references; there is no manual delete in TypeScript/JavaScript.
5. **Mutability spectrum** — `accountNumber`/`ownerName` are `readonly`
   (compiler-enforced); `#balance` is runtime-private with only a getter,
   so outside assignment throws.
6. **Instance vs. static** — `deposit` needs an account;
   `BankAccount.createdCount` belongs to the class and is shared. Watch the
   tests read "before + 2" instead of an absolute total — that *is* the
   cost of shared static state.
7. **Creation rules** — the constructor rejects bad account numbers, blank
   owners, and negative or `NaN` opening balances, so invalid accounts
   cannot exist. (Remember: `NaN < 0` is `false` — hence `Number.isFinite`.)

## Try this before reading the tests

Predict each outcome, then run one test or write a 5-line scratch script:

1. Create Sara (100) and Omar (500). Deposit 50 into Sara. What is Omar's?
2. `const alias = sara; alias.withdraw(30);` — what is `sara.balance` now?
3. Try `sara.balance = -5;` in TypeScript — what does the compiler say?
   Then remove the type error with a cast and run it — what throws?
4. Withdraw 200 from a 100 balance — what is thrown, and what is the
   balance afterwards?
5. Deposit `Number.NaN` — why does the guard need `Number.isFinite`?
6. Read `BankAccount.createdCount` before and after a *failed* creation.

## Honest limits of this lab

- Two objects *can* be created with the same account number; uniqueness
  needs a registry/repository (Stage 6), not one class.
- `readonly` and `private` are compile-time only; only `#balance` is
  enforced at run time. Know which layer guards each rule.
- `createdCount` is learning instrumentation, not real business data.
- No persistence, no interest, no account types — each would be a new
  requirement arriving in a later lesson or case study, on purpose.
