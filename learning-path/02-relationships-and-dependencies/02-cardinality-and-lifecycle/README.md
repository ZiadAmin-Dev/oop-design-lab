# Lesson: Cardinality and Lifecycle

Cardinality and lifecycle: multiplicity (1:1, 1:N, M:N, 0..1), directionality,
ownership, link objects, and enforcing counts in code.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 2 — Relationships & Dependencies
- **Topic folder:** `learning-path/02-relationships-and-dependencies/02-cardinality-and-lifecycle/`
- **Prerequisites:** [Lesson 01 — Relationship Types](../01-relationship-types/README.md)
  (relative claims: association, aggregation, composition).
- **Reference pages:**
  [class diagram notation](../../../reference/uml/class-diagrams.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- read and write multiplicities (`1`, `0..1`, `0..*`, `1..*`) as enforceable promises;
- distinguish 1:1, 1:N, and M:N by asking both sides “many?”;
- recognize when M:N needs a **link object** carrying its own facts;
- choose directionality deliberately and pay its consistency cost consciously;
- enforce counts in code — diagrams alone enforce nothing.

---

## 1. Problem / motivation

University enrollment, drawn by a well-meaning analyst:

```text
Student ────── Course
```

One innocent line. Now the questions arrive, and the line answers none:

- Can Nadia take Calculus *and* Physics this term? (Student → many courses)
- Can Calculus hold 200 students? (Course → many students) → **M:N**
- Can Nadia enroll in Calculus *twice in the same term*? (uniqueness)
- Is there a seat left? (capacity — a number the line never mentioned)
- When she drops, what happens to the *link*? (lifecycle)
- What grade did she get? (the link has *facts* — term, grade)

The naive code mirrors the naive drawing:

```typescript
class Student {
  courseCodes: string[] = []; // "many" by accident, duplicates welcome
}
class Course {
  studentIds: string[] = [];  // a second, independent list to desync
}
```

Two lists, no link object, no capacity, no uniqueness, no grade home,
and two sources of truth already drifting. **Cardinality is not diagram
decoration — it is the rules about how many, how often, and what
happens at the edges.**

**Pause and predict:** “Nadia drops Calculus, then re-enrolls.” In the
two-lists design, which lists change, in what order, and what stops
duplicates in the meantime?

---

## 2. Concept explanation

### 2.1 Multiplicity: reading the numbers

Multiplicity sits at the *target* end of an association and bounds how
many instances of that class one instance on the other side may link:

| Notation | Meaning | Enrollment instance |
|---|---|---|
| `1` | exactly one, always | An enrollment's student; its course |
| `0..1` | zero or one (optional) | An enrollment's grade — `undefined` until graded |
| `0..*` | zero or more, unbounded | A student's enrollments; a course's enrollments |
| `1..*` | one or more | *(e.g. an order's lines once placed)* |
| `3` / `2..5` | exact / bounded range | A course bounded by `capacity` (0..capacity active) |

Read it as a sentence from the near end: at the `Student` end of
`Student "1" — "0..*" Enrollment`, one enrollment has exactly one
student. Getting the end wrong is the most common diagram-reading bug;
say the sentence aloud, always.

### 2.2 The three shapes

Ask “many?” for **each** end independently (full flowchart in
[`diagrams/04-which-cardinality.md`](./diagrams/04-which-cardinality.md)):

- **1:1** — each side at most one partner (Person—Passport,
  User—Profile, Student—Locker). Design questions: merge into one class
  (facts always together?) or keep a unique link (separate lifecycles /
  access patterns)? Uniqueness must be *enforced*, not assumed.
- **1:N** — one side holds a collection (Course—Enrollments bounded by
  capacity; Order—Lines). The “one” side is the natural Creator/owner;
  orphan policy (what happens to parts removed from the collection)
  is a lifecycle decision from Lesson 01.
- **M:N** — both sides many (Student—Course). Two raw lists duplicate
  truth and cannot hold link facts. Default honest shape: a **link
  object** (§2.3).

### 2.3 M:N wants a link object (when the link has facts)

Student↔Course carries *term* and *grade* and a *lifecycle*
(enrolled→dropped). Facts/lifecycle on the link ⇒ promote it:

```text
Student 1 ─── 0..* Enrollment * ─── 1 Course
                  │
                  ├── term: string
                  ├── grade: number | undefined   (0..1)
                  └── status: enrolled | dropped
```

The `Enrollment` class then owns: the uniqueness triple
(student, course, term), the dropped-is-terminal lifecycle, and the
optional grade. The service (§3) owns capacity + creation. Two lists
could hold none of this honestly.

Bare M:N (two mutually-consistent lists, no link facts) exists — but
treat it as the exception requiring justification, not the default.

### 2.4 Directionality: who knows whom, and who pays

- **Unidirectional** (only A navigates to B): cheaper — one side stores
  the link; queries flow one way. Choose when navigation needs are
  truly one-way (course → roster).
- **Bidirectional** (both store it): both queries work
  (`studentsOf`, `coursesOf`) — and *you* pay upkeep: every link/unlink
  updates both sides, ideally in exactly one place (the link object's
  constructor + a coordinating service, §3).

Directionality is a query-pattern decision made visible. “Might need it
someday” is not evidence — Stage 1 Lesson 06's budget rule applies.

### 2.5 Lifecycle: creation, removal, and what “delete” means

Cardinality rules meet lifecycle at the edges:

- **Creation:** who may create a link, and what must hold first?
  (Service checks capacity/uniqueness *before* construction.)
- **Removal:** object destroyed, link marked ended, or part orphaned?
  Our enrollments *transition* to `dropped` — history stays readable
  (`course.enrollments`) while activity filters it out
  (`activeEnrollments`). Destruction would erase the record the
  cardinality counts were computed from.
- **Re-creation:** after drop, the same triple may enroll again as a
  **new** enrollment object — uniqueness applies to *active* links,
  history is never rewritten.

Deletion semantics belong in the design (and later, in FK `ON DELETE`
rules — Stage 10), never in accidental list splicing.

### 2.6 Enforcing cardinality in code

A diagram multiplicity is a promise; code keeps it:

| Promise | Enforcement point in the lab |
|---|---|
| Grade `0..1` | `#grade: number \| undefined`, set only while enrolled |
| ≤ capacity active enrollments | `Course.hasOpenSeat` checked pre-creation by the service |
| ≤ 1 active per (student, course, term) | Duplicate check in `EnrollmentService.enroll` |
| Exactly one student & course per enrollment | Constructor parameters, non-null, linked both ways |
| Dropped is terminal | `drop()` guard; `setGrade` refuses when dropped |

Rule: *every multiplicity you draw gets a guard or a test that would
fail if it broke.* Undrawn-and-unguarded is decoration (§2.1).

### 2.7 What cardinality does not solve

- It does not assign responsibilities: *who enforces* capacity is a
  Lesson 02 (Stage 1) Creator/Expert decision — here, the service +
  course jointly.
- Numbers alone say nothing about *ordering*, ownership, or
  composition (Lesson 01's claims) — combine both readings.
- In-memory counts do not scale to databases: unique constraints and
  FK rules (Stage 10) are the same promises at storage level.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/enrollment/`](./examples/enrollment/README.md).

### Step A — The sides: collections with honest views

```typescript
export class Course {
  #capacity: number;
  #enrollments: Enrollment[] = [];

  public get activeEnrollments(): readonly Enrollment[] {
    return this.#enrollments.filter((enrollment) => enrollment.isActive);
  }

  public get enrolledCount(): number {
    return this.activeEnrollments.length;
  }

  public get hasOpenSeat(): boolean {
    return this.enrolledCount < this.#capacity;
  }
}
```

`Student` mirrors it (`enrollments`, `activeEnrollments`, copy-out).
History is kept; activity is filtered — the lifecycle made visible.

### Step B — The link object owns its facts and lifecycle

```typescript
export class Enrollment {
  #student: Student;
  #course: Course;
  #term: string;
  #status: EnrollmentStatus = "enrolled";
  #grade: number | undefined; // 0..1: absent until graded

  constructor(student: Student, course: Course, term: string) {
    // null/blank guards BEFORE linking either side
    this.#student = student;
    this.#course = course;
    this.#term = term.trim();

    student.registerEnrollment(this); // both sides, at birth
    course.registerEnrollment(this);
  }

  public setGrade(grade: number): void {
    if (this.#status !== "enrolled") {
      throw new Error("A dropped enrollment cannot be graded.");
    }
    // 0..100 finite guard...
    this.#grade = grade;
  }

  public drop(): void {
    if (this.#status !== "enrolled") {
      throw new Error("This enrollment has already been dropped.");
    }
    this.#status = "dropped";
  }
}
```

### Step C — The service enforces the cardinalities at creation

```typescript
public enroll(student: Student, course: Course, term: string): Enrollment {
  // guards: nulls, blank term
  const duplicate = course.activeEnrollments.some(
    (enrollment) =>
      enrollment.student === student && enrollment.term === cleanTerm,
  );
  if (duplicate) throw new Error(/* already enrolled */);

  if (!course.hasOpenSeat) {
    throw new Error(`Course "${course.code}" is full (capacity ${course.capacity}).`);
  }

  const enrollment = new Enrollment(student, course, cleanTerm);
  this.#enrollments.push(enrollment);
  return enrollment;
}
```

**Read the class diagram as:** "Student `1`—`0..*` Enrollment
`*`—`1` Course: the link object is a class because it carries term,
grade, and lifecycle. Multiplicities near each class bound that side;
capacity is the numeric bound the service enforces."
The enrollment flow is drawn in
[`diagrams/02-enroll-sequence.md`](./diagrams/02-enroll-sequence.md).

```mermaid
classDiagram
    class Student {
        -studentId
        -name
        -enrollments
        +activeEnrollments Enrollment[]
    }
    class Enrollment {
        -student
        -course
        -term
        -status
        -grade
        +setGrade(grade) void
        +drop() void
    }
    class Course {
        -code
        -title
        -capacity
        -enrollments
        +activeEnrollments Enrollment[]
        +enrolledCount int
        +hasOpenSeat boolean
    }
    Student "1" --> "0..*" Enrollment : has
    Enrollment "*" --> "1" Course : belongs to
    Enrollment --> Student : for student
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| Two lists (`student.courseCodes`, `course.studentIds`) | Zero new classes; quick sketch | Two truths desync; no home for term/grade; capacity/uniqueness unenforceable | Rejected: the §1 disease |
| **Chosen:** link object + enforcing service | Facts/lifecycle owned once; both navigations consistent; capacity & uniqueness testable | One more class + upkeep discipline | Chosen — link facts are real here |
| Bare M:N lists with a `Map`/Set for dedupe | Simpler than a class | Grade/term/status have nowhere honest to live; drop history rewrites itself | Right only if the link is truly fact-free |
| Unidirectional only (course → roster) | Half the upkeep; one list | `coursesOf(student)` queries need the other side — evidenced here | Bidirectional chosen *because* both reads are required (§2.4) |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `Student(studentId, name)` and `Course(code, title, capacity)` with
   validated facts and copy-out enrollment views (active-filtered too).
2. `Enrollment(student, course, term)`: links both sides in its
   constructor; `grade` absent (`undefined`) until `setGrade` (0–100,
   enrolled-only); `drop()` terminal.
3. `EnrollmentService`: `enroll` (duplicate-active and capacity checks
   before creation), `drop` by triple, `studentsOf`/`coursesOf` reads,
   both over active enrollments.

Build it in small steps:

1. **Cardinality sentences first.** Write “one student has 0..* active
   enrollments; one course has at most `capacity`” as tests-in-words
   before classes.
2. **Sides.** Student/Course with registration hooks (no enrollments yet).
3. **Link object.** Constructor linking + grade/drop lifecycle;
   *pause:* what breaks if registration happens before validation?
4. **Service guards.** Duplicate, then capacity — predict seat counts
   around the boundary (capacity 2: two in, third refused).
5. **Drop-and-return.** Drop frees the seat; same triple re-enrolls as a
   new object while history keeps both. Assert counts both ways.

Final design: [`examples/enrollment/src/enrollment.ts`](./examples/enrollment/src/enrollment.ts)
(plus `student.ts`, `course.ts`, `enrollment-service.ts`) with tests in
[`examples/enrollment/tests/enrollment.test.ts`](./examples/enrollment/tests/enrollment.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **11 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Cardinality promise | Test(s) |
|---|---|
| M:N both reads | enroll links both sides; `studentsOf`/`coursesOf` agree; one student many courses, one course many students |
| Capacity (bounded `0..capacity`) | seat refused at capacity with count unchanged; drop frees the seat |
| Uniqueness (≤1 active per triple) | duplicate active refused; different term allowed; re-enroll after drop creates a *new* object |
| Optional grade (`0..1`) | `undefined` until graded; repeatable while enrolled; 0–100 finite guards; refused after drop |
| Terminal lifecycle | double-drop refused; service drop of unknown triple refused with counts intact |
| Construction safety | null/blank enrollments link *neither* side (both lists asserted empty) |

Edge cases deliberately covered: capacity boundary exactly full,
re-enrollment after drop, history vs. active views. Not tested:
persistence-level unique constraints (Stage 10), waitlists (a new
relationship — discuss in Reflection).

---

## 7. Design decisions and notes

- **Decision made:** M:N modeled with an `Enrollment` link object
  (term + optional grade + enrolled/dropped lifecycle); bidirectional
  navigation kept consistent by constructor-linking; capacity and
  uniqueness enforced by `EnrollmentService` before creation.
- **Alternatives rejected:** dual lists, bare M:N without link facts,
  unidirectional-only navigation — reasons in §4.
- **Local note:** [001-enrollment-cardinality](./design-decisions/001-enrollment-cardinality.md)
- **Design review in one breath:** every multiplicity in the diagram
  has a named enforcement point and a failing-test-that-would-catch-it.
  A number without a guard is a wish.

---

## 8. Common mistakes / code smells

- **Diagram-only cardinality.** `0..*`/`1` labels no code enforces —
  the database (or the next bug) will enforce its own version.
- **Wrong-end reading.** Multiplicity belongs to the *target* end;
  swapping ends turns “student has many enrollments” into nonsense
  nobody tests.
- **Bare M:N with link facts smuggled into side lists.** Grades stored
  “on the student” per course — facts with no home multiply desync.
- **Bidirectional drift.** One side updated, the other forgotten —
  `coursesOf` and `studentsOf` contradicting each other in production.
- **Delete-means-destroy by default.** Splicing history away instead of
  a lifecycle transition; audits and seat-counts then lie differently.
- **Capacity as documentation.** A `capacity` field nobody checks at
  creation time — overflow is a matter of when, not if.
- **1:1 by two fields.** `studentId` on one class and `cardId` on the
  other, synchronized by hope — a unique link (or one class) is honest.

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. Read `Student "1" — "0..*" Enrollment` as a sentence. Which side is
   bounded by `0..*`?
   <details><summary>Answer</summary>From one student: zero or more
   enrollments. Multiplicity sits at the target end — one student has
   0..* enrollments; each enrollment has exactly 1 student.</details>
2. Why does Enrollment exist as a class instead of Nadia appearing in
   `course.studentIds`?
   <details><summary>Answer</summary>The link carries facts (term,
   optional grade) and a lifecycle (enrolled→dropped). Lists have
   nowhere honest to put those, and two lists desync.</details>
3. Capacity is 30, 30 active enrollments exist. Nadia drops. What are
   the counts — active, historical, and what may happen next?
   <details><summary>Answer</summary>Active drops to 29 (seat free),
   history keeps the dropped enrollment; Nadia (or another student)
   may enroll as a *new* object for the triple.</details>
4. When is unidirectional enough, and what would break if we chose it here?
   <details><summary>Answer</summary>When queries flow one way only
   (course→roster). Here `coursesOf(student)` is required, so dropping
   the student→enrollment side would break that read — bidirectional
   is evidenced, not decorative.</details>
5. Small modification: waitlisted students (queue beyond capacity).
   New link, new state, or new object? Argue in one sentence.
   <details><summary>Answer</summary>A waitlist entry is a state of the
   enrollment link (waitlisted→enrolled on promotion) or its own
   queue object — either way it needs lifecycle facts, so it belongs
   in the link model, capacity check becoming “enroll or waitlist”.</details>

Then do the exercise:
[01-team-assignments](./exercises/01-team-assignments.md) — M:N with
roles and capacity on the other side. Its complete reference solution
is always in
[`solutions/`](../../../solutions/02-relationships-and-dependencies/02-cardinality-and-lifecycle/01-team-assignments/README.md).

---

## 10. Further reading and references

- [Class diagram notation](../../../reference/uml/class-diagrams.md) —
  multiplicity syntax and reading rules
- [Glossary](../../../docs/glossary/glossary.md) — association,
  aggregation, composition (UML) rows
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [01-relationship-types](../01-relationship-types/README.md)
- Next lesson: [03-inheritance-design](../03-inheritance-design/README.md)

## Completion check

- [ ] I can read any multiplicity aloud as a correct sentence.
- [ ] I can spot when M:N needs a link object (facts + lifecycle).
- [ ] I can enforce capacity/uniqueness/optionality at creation time.
- [ ] I ran the tests and can explain drop-and-return seat behavior.
- [ ] I reviewed directionality costs (two-sided upkeep).
- [ ] I completed the exercise without copying the enrollment solution.
