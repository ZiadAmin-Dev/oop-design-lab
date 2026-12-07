# Reference Solution: Cached Fetcher

Complete solution for the [Cached Fetcher exercise](../../../../learning-path/00-oop-foundations/06-delegation/exercises/01-cached-fetcher.md)
from [Lesson 06 — Delegation](../../../../learning-path/00-oop-foundations/06-delegation/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **9 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/data-source.ts` | `DataSource` contract + `MapDataSource` (defensive map copy) |
| `src/cached-data-fetcher.ts` | Delegating fetcher: cache hit short-circuits, miss delegates once, failures never cached |
| `tests/cached-data-fetcher.test.ts` | Call-count, invalidation, failure-retry, and wrap-a-fetcher proofs |

## How each requirement is met

| Requirement | Design |
|---|---|
| Same contract both sides | `CachedDataFetcher implements DataSource` — fetchers wrap fetchers |
| Delegate only on miss | Cache lookup first; source asked exactly once per key until invalidated |
| Failures never cached | Store happens only after a successful source return; throws propagate and retry delegates again |
| Guard before delegation | Blank keys rejected in the fetcher (and independently in the source) with zero recorded calls |
| Instance-owned cache | Per-fetcher `Map`; no statics/globals |

## Alternatives rejected

- **Cache in the source (`MapDataSource` memoizes)** — fuses storage with
  fetching policy; other sources could not reuse the caching behavior.
- **Pass-through wrapper without cache** — delegation with zero added
  value; exactly the §8 smell Lesson 06 warns about.
- **Swallowing source errors into a cached placeholder** — hides failures
  and poisons the cache; propagation keeps failures honest and retryable.

## Honest limits

Synchronous string fetches only; no TTL/eviction. An async source or
expiring entries would change the delegator's guards (in-flight
dedup, expiry checks) — the delegation shape itself would survive.
