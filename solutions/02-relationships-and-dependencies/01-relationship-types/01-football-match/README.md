# Reference Solution: Football Match

Complete solution for the [Football Match exercise](../../../../learning-path/02-relationships-and-dependencies/01-relationship-types/exercises/01-football-match.md)
from [Stage 2, Lesson 01 — Relationship Types](../../../../learning-path/02-relationships-and-dependencies/01-relationship-types/README.md).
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
| `src/player.ts` | Independent aggregate part (name, shirt number) |
| `src/player-registry.ts` | Aggregation: register/find/remove, copy-out list |
| `src/referee.ts` | Association partner: name + maintained match list |
| `src/match.ts` | Composition owner of goal events + referee link |
| `src/match-report-formatter.ts` | Per-call dependency contract + plain-text implementation |
| `src/match-report-generator.ts` | Stateless generator holding no formatter |
| `tests/football-match.test.ts` | Lifecycle proofs per relationship kind |

## Classification used

| Pair | Type | Lifecycle sentence |
|---|---|---|
| Registry → Player | Aggregation | Player survives removal, usable elsewhere (tested) |
| Match → GoalEvent | Composition | Events created only by `recordGoal`; meaningless without match |
| Match ↔ Referee | Association (bidirectional) | Independent lives; `assignReferee` keeps both sides consistent, one referee per match |
| Generator → Formatter | Dependency | Per-call argument; generator holds nothing between calls |

## Alternatives rejected

- **Events as public objects callers construct** — composition voided;
  orphan events with scores that disagree become representable.
- **Plain association for registry–player with cascade-delete semantics** —
  deleting a registry would wrongly destroy shared players.
- **Stored formatter field on the generator** — upgrades a per-call
  dependency into permanent association coupling for free.

## Honest limits

Minutes are whole 0–90 (no stoppage time), squads/lineups are out of
scope, and persistence multiplicities are Lesson 02's subject.
