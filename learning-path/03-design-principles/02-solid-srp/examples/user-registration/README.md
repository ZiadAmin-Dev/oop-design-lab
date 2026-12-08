# Example: User Registration — SRP

A small, self-contained lab for
[Stage 3, Lesson 02 — SRP (Single Responsibility)](../../README.md).
Four change actors, four expert classes, one sequencing coordinator.

## Run it

From this folder (`examples/user-registration/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **11 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2`,
`@types/node` — pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/user.ts` | Identity facts only (username/email/hash, validated) |
| `src/registration-validator.ts` | Sign-up policy (one reason: rules) |
| `src/password-hasher.ts` | Hashing contract + SHA-256 teaching implementation |
| `src/user-repository.ts` | Storage contract + in-memory default (duplicates rejected) |
| `src/welcome-notifier.ts` | Announcing contract + recording log default |
| `src/registration-service.ts` | Coordinator: validate → hash → save → welcome |
| `tests/user-registration.test.ts` | Per-boundary rules + recording-fake sequence/fail-fast proofs |

## What to notice, idea by idea

1. **Four actors, four homes** — policy, algorithm, storage, wording
   each change in exactly one file.
2. **Coordinator discipline** — remove sequencing from the service and
   nothing remains; rules live in experts.
3. **Fail-fast is structural** — validation failure leaves hasher,
   repository, and notifier logs empty (asserted).
4. **Swappable seams** — a recording validator subclass and literal
   fakes drive the whole flow in tests.

## Try this before reading the tests

Predict, then run:

1. Password policy tightens to 12 chars — files edited?
2. Duplicate username — which steps ran, which never did?
3. Swap SHA-256 for a fake hasher — service edits needed?
4. Which class changes if welcome becomes an email template?

## Honest limits of this lab

- SHA-256 here is a deterministic teaching hasher, **not** credential
  storage (real systems need bcrypt/argon2 — behind this same contract).
- In-memory repository; persistence boundaries are Stage 9/10.
- One workflow (register) only — more use cases belong in equally
  thin coordinators, not a growing god service.
