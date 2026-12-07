# Exercise: Book Index

Apply Lesson 03 (Abstraction) in a new domain. A complete reference
solution is always provided under
[`solutions/`](../../../../solutions/00-oop-foundations/03-abstraction/01-book-index/README.md)
— compare your contract and tests against it.

## Roadmap location

- **Stage / topic:** 0 — OOP Foundations / 03 Abstraction
- **Prerequisites:** [Lesson 03 — Abstraction](../README.md),
  [Lesson 02 — Encapsulation](../../02-encapsulation/README.md)
- **Reference pages:**
  [TypeScript handbook — interfaces](https://www.typescriptlang.org/docs/handbook/interfaces.html),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario

A library catalog searches book titles. Today the collection is small
and a linear scan is fine. Tomorrow it may be an inverted index (word →
books) for speed. Catalog users must never know — or care — which
mechanism answers their searches; that decision belongs behind a
contract they depend on.

## Requirements

Design the contract, one honest implementation, and a catalog client
(plus tests) with:

- `BookIndex` contract: `addBook(title)` and `search(query)` returning
  matching titles;
- `LinearBookIndex`: titles stored privately in insertion order;
  blank titles rejected; duplicates (case-insensitive) rejected;
  search is case-insensitive substring matching; blank query → `[]`;
- `LibraryCatalog(index)`: constructor-injected contract, null
  rejected; `addBook`/`search` delegated to the index; a `size`
  count that increments only after a successful add;
- callers of the catalog must work unchanged with a *different*
  `BookIndex` implementation (your tests will prove it with a fake).

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- The catalog must not branch on index kind, cast to a concrete index,
  or duplicate search logic itself.
- Index internals (array, ordering beyond insertion) stay private;
  search results are fresh arrays callers cannot use to corrupt it.

## Your tasks

1. Write the contract from the *caller's* question (“find titles
   containing…”) before any implementation.
2. `LinearBookIndex` with its guards and copy-out search results.
3. `LibraryCatalog` delegating add/search; count successes only.
4. A fake-index test: catalog behavior with an unrelated implementation.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Blank/duplicate titles rejected; search state unchanged.
- [ ] Search is case-insensitive substring, insertion order, blank → `[]`.
- [ ] Mutating a returned result array cannot corrupt the index.
- [ ] Catalog works with a fake index implementation, unmodified.
- [ ] Failed adds do not increment the catalog `size`.
- [ ] Null index rejected at construction.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — contract from the caller</summary>

Callers ask: “add this title”, “find titles containing X”. Two
methods capture it; storage order/performance stay unpromised.
</details>

<details>
<summary>Hint 2 — copy-out results</summary>

`filter()` already builds a fresh array — return it directly and
prove isolation by pushing into a result in a test.
</details>

<details>
<summary>Hint 3 — count after success</summary>

Delegate first, increment second. A throwing `addBook` must leave
`size` exactly where it was.
</details>

<details>
<summary>Hint 4 — fake proves abstraction</summary>

An object literal implementing `BookIndex` (fixed results, recorded
calls) is the sharpest test that the catalog depends on contract,
not class.
</details>

## Suggested tests

- Behavior to prove: substring/case rules; insertion order; blank query.
- Edge cases: duplicate differing only by case, blank title, mutating
  results, null index, failed-add counting.

## Reflection

- What did you deliberately leave *unpromised* in the contract
  (ordering guarantees beyond insertion? performance?)?
- Where would an inverted-index implementation differ internally —
  and which of your catalog tests would notice? (Ideally: none.)
- When would *one* implementation make this contract premature again?

## Reference solution

Always provided: [Book Index reference solution](../../../../solutions/00-oop-foundations/03-abstraction/01-book-index/README.md)
— `solutions/00-oop-foundations/03-abstraction/01-book-index/`
with its own `package.json`, `src/book-index.ts`,
`src/library-catalog.ts`, and `tests/book-index.test.ts`
(10 tests passing, typecheck clean).
