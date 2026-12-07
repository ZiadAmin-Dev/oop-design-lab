# Example: Task Board — Responsibilities and Boundaries

A small, self-contained lab for
[Stage 1, Lesson 02 — Responsibilities and Boundaries](../../README.md).
One former god class, split into four single-responsibility boundaries.

## Run it

From this folder (`examples/task-board/`):

```powershell
npm install
npm test
npm run typecheck
```

Expected at authoring time: **13 passed, 0 failed**, no type errors
(Node `v24.15.0`, npm `11.12.1`, TypeScript `^7.0.2`, Vitest `^5.1.2` —
pinned in `package-lock.json`). Re-run it yourself.

## Files

| Path | What it is |
|---|---|
| `src/task-item.ts` | Domain object: title/priority + lifecycle guards |
| `src/task-board.ts` | Collection: Creator + queries + completion rate |
| `src/notifier.ts` | `Notifier` contract + `MessageLogNotifier` |
| `src/board-service.ts` | Coordinator: complete-a-task workflow only |
| `tests/task-board.test.ts` | Per-boundary proofs incl. fail-fast notification log |

## What to notice, idea by idea

1. **One reason to change each** — lifecycle rules in `TaskItem`,
   collection rules in `TaskBoard`, announcing in `Notifier`,
   sequencing in `BoardService`.
2. **Creator + Information Expert** — the board creates and answers
   questions about what it contains; nobody reaches into its list.
3. **Controller, kept small** — the service coordinates three calls
   and stores/computes nothing.
4. **Fail-fast across boundaries** — unknown title ⇒ error, notifier
   log stays empty (asserted, not hoped).

## Try this before reading the tests

Predict, then run:

1. Complete a todo task through the service — notifier log contents?
2. Complete it again — error, and log length after?
3. Push a fake task into `board.tasks` result — board size changes?
4. Which class would change for: new priority level? email wording?
   completion-rate rounding? (Each answer should be exactly one file.)

## Honest limits of this lab

- No persistence/UI/reporting — deliberately absent boundaries, added
  later as their own responsibilities, not stuffed into these classes.
- `MessageLogNotifier` records in memory; real delivery hides behind
  the same contract.
- One coordinator workflow only; more workflows belong in the service
  only while they stay sequencing — the creep line to watch (§8).
