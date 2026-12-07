# Diagram 03 — Enrollment Lifecycle (State Machine)

**Question this diagram answers:** which operations does an enrollment
allow in each state — the lifecycle half of its cardinality rules?

```mermaid
stateDiagram-v2
    [*] --> Enrolled : new Enrollment(...)
    Enrolled --> Enrolled : setGrade(g) [0..100, repeatable]
    Enrolled --> Dropped : drop()
    Dropped --> [*]
```

**Read it as:** an enrollment is born `Enrolled` with grade `undefined`
(the 0..1 end). Grading is a self-transition: allowed repeatedly while
enrolled, refused once dropped. `drop()` is terminal — after it, the
seat is free and a *new* enrollment object (same student/course/term)
may be created, but this object never revives. Deletion in this model
is a state transition, not object destruction: history stays readable
via `course.enrollments`, activity via `activeEnrollments`.

**Back to the lesson:** [Lesson §6 — tests](../README.md#6-tests). Notation:
[state machine reference](../../../../reference/uml/state-machine-diagrams.md).
