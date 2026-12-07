# Reference Solution: Book Index

Complete solution for the [Book Index exercise](../../../../learning-path/00-oop-foundations/03-abstraction/exercises/01-book-index.md)
from [Lesson 03 — Abstraction](../../../../learning-path/00-oop-foundations/03-abstraction/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **10 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/book-index.ts` | `BookIndex` contract + `LinearBookIndex` (private list, linear scan) |
| `src/library-catalog.ts` | Catalog programmed to the contract: delegated add/search, success-only count |
| `tests/book-index.test.ts` | Search rules, isolation, fake-implementation, and counting proofs |

## How each requirement is met

| Requirement | Design |
|---|---|
| Caller-first contract | `addBook(title)` / `search(query)` only — storage and speed unpromised |
| Hidden mechanism | Titles live in a `#private` array; scan logic never escapes the index |
| Safe results | `filter()` returns a fresh array per search; caller mutation cannot corrupt the index |
| Catalog independence | Injected contract, null-guarded; a literal fake implementation runs the catalog unchanged in tests |
| Honest counting | `size` increments only after the index accepts a title |

## Alternatives rejected

- **Catalog reaches into a concrete list and searches itself** — mechanism
  leaks upward; swapping in an inverted index would rewrite the catalog.
- **Search returning the internal array** — the Lesson 02 leak in new
  clothes; results must be copies.
- **Contract exposing storage order/performance guarantees** — promises
  the linear implementation happens to keep today and an indexed one
  may not; unpromised detail stays free to change.

## Honest limits

Linear scan is O(n) per search by design — the exercise's point is that
the *catalog* cannot tell and need not care. An inverted-index
implementation behind the same contract is the natural follow-up
experiment (Lesson 03, §4 decision rule).
