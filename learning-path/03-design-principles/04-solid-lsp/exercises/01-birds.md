# Exercise: Birds

Apply Stage 3 Lesson 04 (LSP) in a new domain. A complete reference
solution is always provided under
[`solutions/`](../../../../solutions/03-design-principles/04-solid-lsp/01-birds/README.md)
— compare your contract and tests against it.

## Roadmap location

- **Stage / topic:** 3 — Design Principles / 04 LSP (Liskov Substitution)
- **Prerequisites:** [Lesson 04 — LSP](../README.md)
- **Reference pages:**
  [SOLID](../../../../reference/design-principles/solid.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — the famous trap, to redesign

A naive hierarchy tempts everyone:

```typescript
abstract class Bird { abstract fly(): string; }
class Penguin extends Bird {
  fly() { throw new Error("penguins cannot fly"); } // ?
}
```

Clients written against `Bird` reasonably call `fly()` on any bird —
the penguin now breaks their expectations at runtime. The inheritance
is the problem, not the penguin. Your job: design a contract where
**every** subtype — sparrow, eagle, penguin — is substitutable.

## Requirements

Design the hierarchy and a kind-blind sanctuary (plus tests):

- `Bird(name)`: narrow base promise — validated name, abstract
  `move()` (honest locomotion description) and `canFly()` (truthful
  yes/no), template `describe()` built on both;
- `FlyingBird extends Bird`: `canFly() === true` plus abstract
  `fly()` capability *below* the base contract;
- `Sparrow` and `Eagle` extend `FlyingBird` with their own
  `move()`/`fly()` wording;
- `Penguin extends Bird` directly: `move()` swims/waddles,
  `canFly() === false`, **no** `fly()` method anywhere on its type;
- `BirdSanctuary`: register (duplicate names rejected), copy-out
  roster, `rollCall()` via `describe()`, `flyingBirds()` via the
  `canFly()` promise — no `instanceof` kind checks.

## Constraints

- TypeScript strict with `noImplicitOverride`, Vitest behavior sentences,
  one independent package.
- The base contract must not promise flight; flight promises live on
  `FlyingBird` only.
- Every subtype must pass the same contract loop through `Bird` refs:
  non-empty move text, truthful canFly, repeatable describe().

## Your tasks

1. Write the four-gate checklist for `Penguin`-as-`Bird` before coding.
2. Base + flying branch; then penguin *without* touching the base.
3. Sanctuary rollCall/flyingBirds through base references only.
4. Contract-loop test mirroring §6 of the lesson.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Penguin is a `Bird` with `canFly() === false` and no `fly()` member.
- [ ] Sparrow/Eagle `fly()` only via `FlyingBird` references.
- [ ] Roll call and flying list work with zero kind checks in sanctuary code.
- [ ] Blank names refused identically by every subtype (base constructor).
- [ ] Duplicate sanctuary names rejected; roster copies protect the list.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — narrow the promise, don't force the subtype</summary>

If a subtype must break a base promise, the base promised too much.
`move()` + truthful `canFly()` is a contract penguins can keep.
</summary>

<details>
<summary>Hint 2 — capabilities live below the promise</summary>

`fly()` belongs on `FlyingBird`, not `Bird`. Clients needing flight
ask for the narrower type — or query `canFly()` at the base.
</details>

<details>
<summary>Hint 3 — describe() is the template</summary>

Build `describe()` once in the base from `move()` + `canFly()`:
every subtype inherits a consistent, repeatable summary.
</details>

<details>
<summary>Hint 4 — sanctuary filters by promise</summary>

`flyingBirds()` filters on `canFly()`, never `instanceof` — new bird
kinds join by honoring the contract, not by editing the sanctuary.
</details>

## Suggested tests

- Behavior to prove: contract loop over all three kinds via `Bird[]`.
- Edge cases: blank names in each subtype, duplicate sanctuary names,
  empty-sanctuary roll call `[]`.

## Reflection

- Which gate would the naive `Penguin extends Bird { fly() throws }`
  violate? Name it precisely.
- What other capability tempts you to widen the base (swim? sing?) —
  and where does it belong instead?
- If sparrows later needed *swimming*, which redesign honestly fits?

## Reference solution

Always provided: [Birds reference solution](../../../../solutions/03-design-principles/04-solid-lsp/01-birds/README.md)
— `solutions/03-design-principles/04-solid-lsp/01-birds/`
with its own `package.json`, `src/bird.ts`, `src/flying-bird.ts`,
`src/penguin.ts`, `src/bird-sanctuary.ts`, and
`tests/birds.test.ts` (7 tests passing, typecheck clean).
