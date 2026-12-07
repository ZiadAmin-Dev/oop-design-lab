# Reference Solution: Flashcard Deck

Complete solution for the [Flashcard Deck exercise](../../../../learning-path/00-oop-foundations/02-encapsulation-and-abstraction/exercises/01-flashcard-deck.md)
from [Lesson 02 — Encapsulation and Abstraction](../../../../learning-path/00-oop-foundations/02-encapsulation-and-abstraction/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **18 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/flashcard-deck.ts` | `FlashcardDeck`: hidden `#cards`, copy-out getter, guarded behavior |
| `tests/flashcard-deck.test.ts` | Vitest tests proving every acceptance criterion |
| `package.json` / `package-lock.json` | Independent package, pinned versions |
| `tsconfig.json` | Strict TypeScript settings |

## How each requirement is met

| Requirement | Design |
|---|---|
| Non-blank deck name | `readonly name`, trimmed, validated in constructor; decks start empty |
| `addCard` guards | Blank front/back rejected; duplicate front (the card's key) rejected — all throws before mutation |
| `removeCard` guards | Blank/missing front rejected, deck unchanged |
| Membership without representation | `hasCard(front)` behavior query; blank → `false` |
| Safe inspection | `cards` returns fresh copies; `cardCount` computed, getter-only (assignment throws `TypeError`) |
| Static demo | `createdCount` shared by the class, incremented only on successful creation |

**Required static critique:** a global deck counter is a bad idea in real
study software because it is order-dependent in tests, counts across all
learners and subjects indiscriminately, and is not concurrency-safe —
usage statistics belong in a catalogue/report, not on the deck.

## Alternatives rejected

- **Public `cards` array** — callers could insert blank/duplicate cards
  directly, voiding every invariant.
- **Getter returning the internal list** — the classic leaky abstraction;
  privacy of the field is irrelevant once the reference escapes.
- **Card identity by object reference** — two cards with the same front
  must collide by *value* (front is the key), or duplicates slip in.

## Honest limits

Review scheduling, per-card known/hard state, and sharing cards between
decks are deliberately absent — each hints at a new object (a review
session, a progress record) for later stages, not more state crammed
into the deck.
