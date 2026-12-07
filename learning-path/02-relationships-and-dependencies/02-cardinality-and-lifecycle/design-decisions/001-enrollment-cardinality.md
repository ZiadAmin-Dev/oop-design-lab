# Design Decision 001: Enrollment Cardinality Model for Stage 2 Lesson 02

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 2 Lesson 02 must teach multiplicity reading, the three shapes
(1:1, 1:N, M:N), directionality costs, link objects, and lifecycle —
enforced in code, not just drawn. Student↔Course enrollment is the
canonical M:N whose link carries real facts (term, optional grade) and
rules (capacity, one active enrollment per triple, terminal drop).

## Decision

- Model M:N with an `Enrollment` link object holding student, course,
  term, status (`enrolled`/`dropped`), and optional grade (`undefined`
  until graded, 0..100 thereafter);
- bidirectional navigation kept consistent by construction: the
  `Enrollment` constructor registers on both sides after validation,
  so failed creations link neither side;
- `EnrollmentService` is the sole creator and enforces capacity
  (`Course.hasOpenSeat`) and one-active-per-(student, course, term)
  before construction; dropped enrollments remain as history and the
  same triple may re-enroll as a new object;
- read views distinguish history (`enrollments`) from activity
  (`activeEnrollments`) on both sides.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Dual lists (course codes on student, student ids on course) | Two truths desync; no home for term/grade/lifecycle; capacity unenforceable atomically |
| Bare M:N without link object | Link facts have nowhere honest to live; drop history rewrites itself |
| Unidirectional (course→roster only) | `coursesOf(student)` is an evidenced read; dropping the student side would break it |

## Consequences

- **Gains:** every drawn multiplicity has a guard and a test; seat
  freeing/re-enrollment semantics are precise; link facts owned once.
- **Costs / limits:** bidirectional upkeep discipline required;
  identity is per-object (registry-by-id is persistence territory);
  waitlists deliberately excluded (future link state, not built now).
- **Follow-ups:** Lesson 03 applies the same honesty to inheritance
  designs; Stage 10 maps these cardinalities to FK/unique constraints.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/enrollment/README.md](../examples/enrollment/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
