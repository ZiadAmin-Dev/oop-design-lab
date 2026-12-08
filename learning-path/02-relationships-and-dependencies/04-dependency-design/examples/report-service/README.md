# Example: Report Service — Dependency Design

A small, self-contained lab for
[Stage 2, Lesson 04 — Dependency Design](../../README.md). The service
depends only on three one-method contracts; every volatile mechanism
sits behind one of them.

## Run it

From this folder (`examples/report-service/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **9 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/data-source.ts` | `DataSource` contract + `StaticRowsDataSource` (copies in/out) |
| `src/report-formatter.ts` | `ReportFormatter` contract + plain-text implementation |
| `src/report-sender.ts` | `ReportSender` contract + recording log implementation |
| `src/report-service.ts` | Stable core: validate → fetch → format → send, contracts only |
| `tests/report-service.test.ts` | Order/fail-fast proofs, swap proofs, copy-safety proofs |

## What to notice, idea by idea

1. **Direction** — implementations depend inward on contracts; the
   service never names a concrete class.
2. **Surface** — one method per contract; fakes are object literals.
3. **Fail-fast sequencing** — blank title asks nobody; a throwing
   formatter means the sender is never called (asserted logs).
4. **Transitive walls** — file/network/parser details cannot leak
   into the core because no arrow reaches them from it.

## Try this before reading the tests

Predict, then run:

1. Blank title — which collaborators' logs stay empty?
2. Formatter throws — sender log?
3. Swap in a fake everything — service edits needed?
4. Mutate the rows array after constructing the source — fetch changes?

## Honest limits of this lab

- Rows are in-memory strings; real sources (files/APIs) are future
  implementations behind the same contract.
- Synchronous only; async sources are Stage 10 material.
- Assembly is manual coding here; DI containers are Stage 4.
