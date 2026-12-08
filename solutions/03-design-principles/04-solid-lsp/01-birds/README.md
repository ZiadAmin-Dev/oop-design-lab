# Reference Solution: Birds

Complete solution for the [Birds exercise](../../../../learning-path/03-design-principles/04-solid-lsp/exercises/01-birds.md)
from [Stage 3, Lesson 04 — LSP](../../../../learning-path/03-design-principles/04-solid-lsp/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **7 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/bird.ts` | Narrow base contract: name, `move()`, truthful `canFly()`, template `describe()` |
| `src/flying-bird.ts` | `FlyingBird` capability branch + `Sparrow`/`Eagle` |
| `src/penguin.ts` | Lawful flightless subtype: swims/waddles, `canFly() === false` |
| `src/bird-sanctuary.ts` | Kind-blind registry: roll call + flying filter via promises |
| `tests/birds.test.ts` | Contract loop, widening-free substitution, and sanctuary proofs |

## The LSP move

The naive design promises flight on `Bird`, forcing `Penguin` to either
lie (`fly()` returns something false) or refuse (strengthened
precondition). The solution **narrows the base promise** to honest
locomotion + truthful capability, and drops `fly()` to the
`FlyingBird` branch where it is keepable. Penguin then passes all four
gates as a plain `Bird` — substitutability by contract design, not by
forcing the subtype.

## Alternatives rejected

- **Penguin extends a fly-promising Bird and throws** — precondition/
  postcondition violation discovered by clients at runtime.
- **`instanceof` kind checks in the sanctuary** — type-switch debt;
  new kinds would edit the sanctuary instead of joining it.
- **One Bird class with a `canFly` flag and move-switch** — the §1
  flag disease in feathers; kinds edited centrally forever.

## Honest limits

Movement is descriptive text (no physics/state machine); swimming as a
capability would deserve its own branch if a client ever needs it —
the same narrowing discipline, applied again.
