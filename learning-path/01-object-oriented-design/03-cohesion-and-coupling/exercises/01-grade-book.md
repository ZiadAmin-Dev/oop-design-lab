# Exercise: GradeBook

Apply Stage 1 Lesson 03 in a new domain. A complete reference solution
is always provided under
[`solutions/`](../../../../solutions/01-object-oriented-design/03-cohesion-and-coupling/01-grade-book/README.md)
— compare your boundaries and tests against it.

## Roadmap location

- **Stage / topic:** 1 — Object-Oriented Design Fundamentals / 03 Cohesion and Coupling
- **Prerequisites:** [Lesson 03 — Cohesion and Coupling](../README.md),
  [Lesson 02 — Responsibilities and Boundaries](../../02-responsibilities-and-boundaries/README.md)
- **Reference pages:**
  [GRASP](../../../../reference/design-principles/grasp.md),
  [glossary](../../../../docs/glossary/glossary.md)

## Scenario — the god class to retire

`GradeManager` currently: registers students, records grades, computes
averages and class rankings, formats report cards, emails parents,
and exports CSV. A grading-scale change, a report redesign, and a new
parent channel all edit the same class — and testing the average drags
in the email code.

## Requirements

Split by cohesion; loosen coupling at every seam (plus tests):

- `Student(name)`: owns name + grades; `addGrade(score)` validated
  finite 0–100; `average()` (0 when empty); grades copy-out only;
- `GradeBook`: Creator + collection Expert — `registerStudent`
  (duplicate names rejected), `findByName`, copy-out `students`,
  `classAverage()`, `honorRoll(minAverage)` validated 0–100;
- `ReportFormatter` contract + plain-text implementation
  (name, grades, average — presentation only);
- `ParentNotifier` contract + recording implementation
  (announcing only);
- `GradeService(gradeBook, formatter, notifier)`: coordinator only —
  `publishReportFor(name)` finds → formats → notifies once → returns
  the report; unknown students throw with **no** notification.

## Constraints

- TypeScript strict, Vitest behavior sentences, one independent package.
- No god/extended manager; service contains no averaging/formatting logic.
- Collaborators injected as contracts; fakes must work in service tests.

## Your tasks

1. List `GradeManager`'s reasons to change; group into cohesive boxes.
2. `Student` alone: guards + average + copy-out, tested alone.
3. `GradeBook`: create/find/query; predict `classAverage` by hand.
4. Formatter + notifier contracts with default implementations.
5. `GradeService`: sequencing only; fake-collaborator test with
   asserted call sequence.
6. `npm test` + `npm run typecheck`; record real results.

## Acceptance criteria

- [ ] Each class passes the describe-without-“and” test (§2.1).
- [ ] Invalid scores/names/thresholds rejected; state unchanged.
- [ ] Averages and honor roll computed by their owning experts.
- [ ] Service runs end-to-end on fakes for formatter + notifier.
- [ ] Unknown student: throw, zero notifications.
- [ ] All tests pass; `tsc --noEmit` clean.

## Hints

Reveal one at a time — try to need as few as possible.

<details>
<summary>Hint 1 — averages live with grades</summary>

`Student.average()` reads only its own list (Information Expert);
`GradeBook.classAverage()` averages the students it owns.
</details>

<details>
<summary>Hint 2 — creator owns duplicates</summary>

Registration checks duplicates inside `GradeBook.registerStudent`,
like Lesson 02's board — callers never pre-check.
</details>

<details>
<summary>Hint 3 — service is a sequence, not a brain</summary>

find → format → notify → return. If your service computes an
average or builds a string row-by-row, a boundary slipped.
</details>

<details>
<summary>Hint 4 — fakes prove looseness</summary>

Object literals for formatter/notifier in tests: if the service
needed edits to accept them, coupling is still concrete somewhere.
</details>

## Suggested tests

- Behavior to prove: per-class cohesion (unit tests per boundary) and
  service coordination with fakes.
- Edge cases: empty grade book average 0, empty student average 0,
  threshold boundaries 101/−1, duplicate names by case.

## Reflection

- Draw your dependency arrows: which point at contracts, which (if
  any) at concretes? Justify each concrete arrow or remove it.
- Which change would land in exactly one class now — and which still
  surfaces in two? Is that acceptable, or a seam to redraw?
- Where is coordinator creep most likely to start in your service?

## Reference solution

Always provided: [GradeBook reference solution](../../../../solutions/01-object-oriented-design/03-cohesion-and-coupling/01-grade-book/README.md)
— `solutions/01-object-oriented-design/03-cohesion-and-coupling/01-grade-book/`
with its own `package.json`, `src/student.ts`, `src/grade-book.ts`,
`src/report-formatter.ts`, `src/parent-notifier.ts`,
`src/grade-service.ts`, and `tests/grade-book.test.ts`
(14 tests passing, typecheck clean).
