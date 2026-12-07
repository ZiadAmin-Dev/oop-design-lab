# Reference Solution: Coffee Machine

Complete solution for the [Coffee Machine exercise](../../../../learning-path/00-oop-foundations/04-composition-and-delegation/exercises/01-coffee-machine.md)
from [Lesson 04 — Composition and Delegation](../../../../learning-path/00-oop-foundations/04-composition-and-delegation/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **13 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/coffee-machine.ts` | Step interfaces (`BeanGrinder`, `WaterBoiler`, `Brewer`) + `CoffeeMachine` delegator |
| `src/default-parts.ts` | `BurrGrinder`, `StandardBoiler` (93°C), `PourOverBrewer` |
| `tests/coffee-machine.test.ts` | Recording-fake order proofs, swap tests, validation proofs |

## How each requirement is met

| Requirement | Design |
|---|---|
| Independent parts, one contract each | Three one-method interfaces; defaults implement exactly one each |
| Constructor-injected composition | `CoffeeMachine(grinder, boiler, brewer)`, held in `#private` fields, null-guarded at run time |
| Delegation with added value | Machine validates inputs first, then delegates grind → heat → brew, passing each result onward |
| Fail before delegating | `RangeError` on invalid water/beans with zero collaborator calls (recording fakes prove the empty log) |
| Single-part variation | Swapping only the brewer changes only the cup's style; one boiler instance can serve two machines |

## Alternatives rejected

- **Machine subclasses per configuration** (`EspressoMachine extends CoffeeMachine`) — the Lesson 03 fuse problem: parts × styles multiply into classes.
- **One god coffee class** with grind/heat/brew methods and mode flags — internal branches per part; parts untestable in isolation.
- **Exposing parts as public fields** — callers could swap a grinder mid-flight and break the machine's guarantees; parts stay private.

## Honest limits

Parts are synchronous and stateless here. A grinder that dulls over time
or a boiler with warm-up state would make sharing-vs-owning a real
lifecycle decision — deliberately left as the exercise reflection asks.
