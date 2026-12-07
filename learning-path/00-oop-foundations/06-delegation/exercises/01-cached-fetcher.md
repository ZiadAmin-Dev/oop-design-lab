# Exercise: Cached Fetcher

Apply Lesson 06 (Delegation) in a new domain. A complete reference
solution is always provided under
[`solutions/`](../../../../solutions/00-oop-foundations/06-delegation/01-cached-fetcher/README.md)
— compare your delegation design and tests against it.

## Roadmap location

- **Stage / topic:** 0 — OOP Foundations / 06 Delegation
- **Prerequisites:** [Lesson 06 — Delegation](../README.md),
  [Lesson 05 — Composition](../../05-composition/README.md)
- **Reference pages:**
  [TypeScript handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario

An app fetches string values by key from a slow source (a map today, a
database tomorrow). Fetching is delegated to a `DataSource`
collaborator — but repeated fetches of the same key should not re-ask
the source. Somebody must sit in front of the source, remember answers,
and only delegate on a miss.

## Requirements

Design the contract, a default source, and a delegating caching
fetcher (plus tests) with:

- `DataSource` contract: `fetch(key): string`;
- `MapDataSource(entries)`: copies the supplied map; rejects blank keys
  and missing keys;
- `CachedDataFetcher(source)`: constructor-injected, null-rejected;
  itself implements `DataSource` (fetchers can wrap fetchers);
- `fetch(key)`: blank key rejected *before* delegating; cache hit
  returns without asking the source; miss delegates once, stores,
  returns; source failures propagate and are **never cached**;
- `invalidate(key)`: drops a cached entry (blank rejected), next fetch
  delegates again; `cacheSize` read-only inspection.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- The cache must not swallow errors: failures stay visible and retried.
- No global/static cache — each fetcher owns its cache instance.

## Your tasks

1. Contract + `MapDataSource` first; predict the copy-on-construction test.
2. `CachedDataFetcher`: guard → cache check → delegate → store → return.
3. Recording fake source in tests: prove miss/hit/invalidate call counts.
4. Failure test: source throws once, then succeeds — second fetch must
   delegate again (proving failures are not cached).
5. Wrap-a-fetcher test: outer + inner caches, source asked once total.

## Acceptance criteria

- [ ] Miss delegates once; hits delegate zero times (call-count proof).
- [ ] Distinct keys cache independently; `cacheSize` tracks entries.
- [ ] `invalidate` reports prior presence and forces re-delegation.
- [ ] Blank keys throw before any delegation (empty call log).
- [ ] Source failures propagate uncached; retry delegates again.
- [ ] A fetcher wrapping a fetcher asks the ultimate source once.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — same contract both sides</summary>

`CachedDataFetcher implements DataSource` is what lets fetchers wrap
fetchers. Delegation target and delegator share one signature.
</details>

<details>
<summary>Hint 2 — store only after success</summary>

Call the source first, *then* `cache.set(...)`. If the call throws,
control never reaches the store — failures stay uncached for free.
</details>

<details>
<summary>Hint 3 — trim once, consistently</summary>

Clean keys (trim) at every entry point — fetch, invalidate, source —
so `" a "` and `"a"` are the same cache slot.
</details>

<details>
<summary>Hint 4 — count with a fake</summary>

A test-local source pushing keys into an array turns "delegates

only on miss" from a claim into an asserted call log.
</details>

## Suggested tests

- Behavior to prove: miss/hit counts; per-key independence; invalidate.
- Edge cases: blank keys (zero delegations), failing source then retry,
  caller mutating its map after `MapDataSource` construction.

## Reflection

- What value does the caching delegator add beyond forwarding? Name it.
- Which failures must *not* be cached, and how does your code guarantee it?
- Where would a pass-through-only wrapper (no cache) become a smell?
- If the source became async tomorrow, which lines of your design
  would change — and which delegator promises would survive?

## Reference solution

Always provided: [Cached Fetcher reference solution](../../../../solutions/00-oop-foundations/06-delegation/01-cached-fetcher/README.md)
— `solutions/00-oop-foundations/06-delegation/01-cached-fetcher/`
with its own `package.json`, `src/data-source.ts`,
`src/cached-data-fetcher.ts`, and
`tests/cached-data-fetcher.test.ts` (9 tests passing, typecheck clean).
