# Example: Key-Value Store — Abstraction

A small, self-contained lab for
[Lesson 03 — Abstraction](../../README.md). One contract
(`KeyValueStore`), two hidden storage mechanisms, one caller that
cannot tell them apart.

## Run it

From this folder (`examples/key-value-store/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **20 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/key-value-store.ts` | `KeyValueStore` contract + `MapKeyValueStore` + `ArrayKeyValueStore` |
| `src/settings.ts` | Caller programmed to the contract only (theme setting) |
| `tests/key-value-store.test.ts` | One contract suite run against both implementations + Settings proofs |

## What to notice, idea by idea

1. **Contract first** — four methods (`set/get/delete/has`) are the
   entire promise; Map vs. array storage never crosses it.
2. **Same tests, both implementations** — one shared contract suite
   runs against Map and Array stores; passing both *is* the abstraction
   working.
3. **Caller independence** — `Settings` runs identical code on Map,
   Array, and a fake store from the tests.
4. **Encapsulation inside abstraction** — each implementation guards
   its own rules (blank keys, non-string values) behind `#private` storage.

## Try this before reading the tests

Predict, then run:

1. Set `"theme"` twice on each store — `get` returns?
2. Delete a missing key — return value, exception, or silence?
3. Hand `Settings` a fake store whose `get` always returns `"ocean"` —
   what does `theme()` answer, and what did Settings need to change?
4. Mutate nothing on the stores: which mechanism facts can a caller
   *never* observe through the contract?

## Honest limits of this lab

- Both implementations are in-memory; a file/database store would plug
  in behind the same contract (that is the point — try sketching its
  `set`/`get` in a scratch file if curious).
- Values are strings only; typed values are a caller-side encoding
  decision, not this contract's job.
- No expiry, namespaces, or concurrency — later boundary problems.
