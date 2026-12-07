# Reference Solution: GradeBook

Complete solution for the [GradeBook exercise](../../../../learning-path/01-object-oriented-design/03-cohesion-and-coupling/exercises/01-grade-book.md)
from [Stage 1, Lesson 03 — Cohesion and Coupling](../../../../learning-path/01-object-oriented-design/03-cohesion-and-coupling/README.md).
Always present for every exercise — see the [solutions index](../../../README.md).

## Run it

From this folder:

```powershell
npm install
npm test
npm run typecheck
```

Verified at authoring time: **14 tests passed, 0 failed**, `tsc --noEmit`
clean (Node `v24.15.0`, TypeScript `^7.0.2`, Vitest `^5.1.2`).

## Files

| Path | What it is |
|---|---|
| `src/student.ts` | Owns name + grades; average expert |
| `src/grade-book.ts` | Creator + collection expert (find, class average, honor roll) |
| `src/report-formatter.ts` | `ReportFormatter` contract + plain-text implementation |
| `src/parent-notifier.ts` | `ParentNotifier` contract + recording implementation |
| `src/grade-service.ts` | Coordinator: find → format → notify → return |
| `tests/grade-book.test.ts` | Per-boundary proofs + fake-collaborator service proof |

## How the god class was split

| Former `GradeManager` duty | New owner |
|---|---|
| Grade storage + validation + average | `Student` |
| Registration, uniqueness, class questions | `GradeBook` |
| Report layout | `ReportFormatter` |
| Parent delivery | `ParentNotifier` |
| Publish workflow | `GradeService` (sequencing only) |
| CSV export | *Deliberately absent* — a future formatter boundary, not smuggled in |

Coupling: `GradeService` depends only on the grade-book type and two
contracts; tests drive it with literal fakes for formatter and notifier.

## Alternatives rejected

- **One manager with private helpers** — reasons stay fused; unit tests
  still need the whole world.
- **Service computing averages/formatting itself** — cohesion theft back
  into the coordinator.
- **Concrete formatter/notifier constructed inside the service** —
  tight coupling by `new`; swaps and fakes then require edits.

## Honest limits

No persistence, real email, or CSV export. Each would arrive as its own
cohesive collaborator behind a contract — the seam analysis, not the
god class, decides where.
