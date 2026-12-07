# Reference Solution: Team Assignments

Complete solution for the [Team Assignments exercise](../../../../learning-path/02-relationships-and-dependencies/02-cardinality-and-lifecycle/exercises/01-team-assignments.md)
from [Stage 2, Lesson 02 — Cardinality and Lifecycle](../../../../learning-path/02-relationships-and-dependencies/02-cardinality-and-lifecycle/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **8 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/developer.ts` | M:N side: identity + assignment views (history/active) |
| `src/project.ts` | M:N side: capacity + `hasOpenSlot` + assignment views |
| `src/assignment.ts` | Link object: role, assigned→removed lifecycle, both-sides registration |
| `src/assignment-service.ts` | Sole creator: duplicate + capacity guards before construction |
| `tests/team-assignments.test.ts` | Both-ways reads, capacity boundary, removal/rejoin proofs |

## Cardinality decisions

| Pair | Multiplicity | Enforcement |
|---|---|---|
| Developer → Assignment | 1 → 0..* (active subset) | `registerAssignment` in link constructor |
| Project → Assignment | 1 → 0..* bounded by `maxMembers` | Service capacity check pre-creation |
| Developer ↔ Project | `\* — \*` via Assignment | One active per pair; removed links may be replaced by new objects |

## Alternatives rejected

- **Member lists on both sides without a link object** — roles and
  removal lifecycle homeless; the two lists desync on the first removal.
- **Deleting assignment objects on removal** — history/audit lost;
  rejoin semantics become ambiguous.
- **Capacity checked by callers** — the promise lives in a diagram while
  the code overflows; the service is the single creation gate.

## Honest limits

Identity is by object instance (ID registries are persistence-scope);
allocation percentages and dates on the link are natural extensions
that would enrich — not replace — the link object.
