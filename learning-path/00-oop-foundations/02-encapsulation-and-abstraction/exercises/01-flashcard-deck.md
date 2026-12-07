# Exercise: Flashcard Deck

Apply Lesson 02 in a new domain. A complete reference solution is always
provided under [`solutions/`](../../../../solutions/00-oop-foundations/02-encapsulation-and-abstraction/01-flashcard-deck/README.md)
— compare your design and tests against it.

## Roadmap location

- **Stage / topic:** 0 — OOP Foundations / 02 Encapsulation and Abstraction
- **Prerequisites:** [Lesson 02 — Encapsulation and Abstraction](../README.md),
  [Lesson 01 — Classes and Objects](../../01-classes-and-objects/README.md)
- **Reference pages:**
  [TypeScript handbook — classes](https://www.typescriptlang.org/docs/handbook/classes.html),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario

A study app keeps decks of flashcards. Each card has a *front* (the prompt)
and a *back* (the answer). A deck must never contain blank sides or two
cards with the same front, and outside code must never be able to edit a
deck's cards directly — decks change only through deck behavior.

## Requirements

Design and implement a `FlashcardDeck` class (plus tests) with:

- a non-blank deck **name**, fixed at creation;
- `addCard(front, back)`: both sides trimmed and non-blank; a card whose
  front already exists is rejected, state unchanged;
- `removeCard(front)`: removes that card; a missing or blank front is
  rejected, state unchanged;
- `hasCard(front)`: answers membership without exposing representation
  (blank front → `false`);
- read-only inspection only: `cards` (defensive copies, safe to mutate),
  `cardCount` (no outside setter);
- one **static** member demonstrating class-shared state — plus a written
  sentence on why it might be a bad idea in real study software.

## Constraints

- TypeScript in strict mode, Vitest tests as behavior sentences.
- One independent lab: own `package.json`, `src/`, `tests/` — no
  workspace, no framework beyond the test runner, no patterns/interfaces/
  base classes.
- Rejections must never silently succeed or partially mutate the deck.

## Your tasks

1. Shape first: hidden card list, copy-out `cards` getter, computed
   `cardCount`. Predict what a caller breaks with each exposure style.
2. Constructor: non-blank name only; decks start empty.
3. `addCard` / `removeCard` / `hasCard` with guards before mutation.
4. Tests: creation rules, happy paths, every rejection (state unchanged),
   snapshot mutation attack, two-deck independence, alias visibility,
   no-setter assignment throws.
5. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Blank deck name, blank front, or blank back cannot be created/added.
- [ ] Duplicate front is rejected; deck unchanged.
- [ ] `removeCard` on a missing/blank front is rejected; deck unchanged.
- [ ] Mutating returned card copies (edit + push) never changes the deck.
- [ ] `cardCount` cannot be assigned from outside (compile-time and, via
      a cast, run-time proof).
- [ ] Two decks are independent; an alias observes the same deck.
- [ ] All tests pass and `tsc --noEmit` is clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — shape</summary>

Runtime-private `#cards` array; `cards` getter maps to fresh
`{front, back}` copies; `cardCount` computed from the array length.
</details>

<details>
<summary>Hint 2 — identity of a card</summary>

In this exercise the *front* is the card's key within a deck (like a
line's name in the cart). Duplicate front = duplicate identity = reject.
</details>

<details>
<summary>Hint 3 — guards before mutation</summary>

Trim first, validate, check duplicates/missing — only then push/splice.
Every throw happens before any state change.
</details>

<details>
<summary>Hint 4 — static</summary>

Reuse the honest option from the lessons, and write the critique —
why a global deck counter is questionable learning software metrics.
</details>

## Suggested tests

- Behavior to prove: add → has → remove round trip; duplicate rejection;
  snapshot attack; independence; alias; no-setter throw.
- Edge cases: whitespace-only front/back/name, removing from empty deck,
  state unchanged after every rejection.

## Reflection

- Which members are interface, which are implementation — and what could
  change inside without touching callers?
- Which exposure did you reject (public array? leaky getter?) and why?
- What pressure arrives next — review scheduling, "known" state per card,
  decks sharing cards? Which of those belong in the deck, and which hint
  at a new object? (Later stages answer.)

## Reference solution

Always provided: [Flashcard Deck reference solution](../../../../solutions/00-oop-foundations/02-encapsulation-and-abstraction/01-flashcard-deck/README.md)
— `solutions/00-oop-foundations/02-encapsulation-and-abstraction/01-flashcard-deck/`
with its own `package.json`, `src/flashcard-deck.ts`, and
`tests/flashcard-deck.test.ts` (18 tests passing, typecheck clean).
