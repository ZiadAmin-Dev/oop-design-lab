# Lesson: Responsibilities and Boundaries

Responsibilities and boundaries: object-level SRP, assigning who knows
and who does, class boundaries, avoiding God Objects.

> **Status of this lesson file:** the lesson, example code, and tests are
> written and passing. Your completion is still pending — tick the completion
> check at the bottom only after you have studied the exercise, run the tests,
> and answered the recall questions. `docs/progress/progress.md` is updated
> only at that point, never just because a file was created.

## Roadmap location

- **Stage:** 1 — Object-Oriented Design Fundamentals
- **Topic folder:** `learning-path/01-object-oriented-design/02-responsibilities-and-boundaries/`
- **Prerequisites:** [Stage 1 Lesson 01 — Object-Oriented Thinking](../01-object-oriented-thinking/README.md)
  (know/do/refuse introduced there; this lesson makes it structural).
- **Reference pages:**
  [GRASP](../../../reference/design-principles/grasp.md),
  [TypeScript quick reference](../../../reference/typescript-quick-reference.md),
  [glossary](../../../docs/glossary/glossary.md)

**By the end of this lesson you should be able to:**

- assign a responsibility to exactly one owner, with a reason;
- spot a God Object by its *reasons to change*, not by its line count;
- split a fused class along know/do/refuse seams without fragmenting it;
- use Information Expert, Creator, and Controller thinking (preview of GRASP);
- draw boundaries: domain object vs. collection vs. coordinator vs. collaborator.

---

## 1. Problem / motivation

First version of a task board, honestly written by a busy developer:

```typescript
export class TaskBoardManager {
  tasks: any[] = [];

  addTask(title: string, priority: string) { /* validate, push, dedupe? */ }
  startTask(title: string) { /* find, flip status... */ }
  completeTask(title: string) { /* flip, notify user by email + log... */ }
  tasksByStatus(status: string) { /* filter... */ }
  completionRate() { /* count done / total... */ }
  exportCsv() { /* format rows, escape commas... */ }
  sendDailyDigest() { /* gather, format, send... */ }
}
```

It works. It also has a disease you can feel before you can name it:

- **Every change lands here.** New priority rule? This class. New
  notification wording? This class. CSV escaping bug? This class.
  One class, four unrelated reasons to change — and every edit risks
  the other three.
- **Tests must build the world.** To test completion-rate rounding you
  construct tasks, start them, complete them, and ignore email side
  effects that may actually fire.
- **Nobody can say what it IS.** Storage? Domain rules? Reporting?
  Messaging? Ask three developers, get four answers.

**Pause and predict:** tomorrow, "priority rules change" and "email
wording changes" arrive in the same week. In this design, how many
files are edited — and how many unrelated behaviors might break?

---

## 2. Concept explanation

### 2.1 Responsibility: one owner per job

A **responsibility** is a job an object owns end-to-end: the knowledge
it needs, the behavior it offers, the rules it refuses to break.
Assignment starts with the Stage 1 Lesson 01 questions — *who knows
this? who does this? who refuses that?* — now applied as architecture:

| Object | Owns (one sentence) |
|---|---|
| `TaskItem` | A task's title, priority, and lifecycle transitions |
| `TaskBoard` | The collection: creation, uniqueness, queries, rate |
| `Notifier` | Announcing messages (delivery is its whole job) |
| `BoardService` | The complete-a-task workflow across the three above |

If a sentence needs "and also" twice, the boundary is wrong.

### 2.2 Object-level SRP: one reason to change

The **Single Responsibility Principle**, at object level for now
(formal treatment: Stage 3): *a class should have one reason to
change.* Test it by listing change sources:

- `TaskBoardManager` changes when **lifecycle rules** change, when
  **notification wording** changes, when **CSV format** changes, when
  **query semantics** change → four reasons → split.
- `TaskItem` changes when lifecycle rules change → one reason → healthy.

Line count is a symptom, not the diagnosis. A 300-line class with one
reason to change can be cleaner than a 60-line class with three.

### 2.3 Boundaries: four kinds, four jobs

Healthy designs separate boundary *kinds*, not just classes:

| Boundary kind | Job | Our example |
|---|---|---|
| **Domain object** | Owns state + its rules | `TaskItem` (lifecycle guards) |
| **Collection / aggregate owner** | Creates, holds, queries members | `TaskBoard` (Creator + Expert) |
| **Coordinator (Controller)** | Runs one use-case workflow across objects | `BoardService.completeTask` |
| **Pure fabrication / collaborator** | A needed job no domain object owns | `Notifier` (announcing) |

Mixing kinds in one class is how God Objects form: domain rules
dragging IO, storage dragging presentation, coordination dragging
formatting — all in one file, all changed by every requirement.

### 2.4 Three GRASP questions that assign responsibilities

GRASP (full treatment: Stage 3) names three ideas we use here informally:

- **Information Expert** — *who has the information?* The board owns
  the task list, so the board answers completion rate and status
  queries. Rules live beside the data they read.
- **Creator** — *who should create this?* The board aggregates tasks,
  so `board.createTask(...)` creates them — creation sits with the
  container that enforces uniqueness.
- **Controller** — *who handles this system event?* "Complete task"
  arrives from outside; a small `BoardService` coordinates board +
  task + notifier without becoming either the UI or a domain entity.

Use the one that names your actual pressure; applying all nine at once
is cargo-cult design (the GRASP reference's first trap).

### 2.5 God Object symptoms (diagnose reasons, not lines)

A class is drifting God-ward when several of these hold:

- methods serve unrelated goals (storage + lifecycle + formatting + IO);
- it imports/knows nearly every other class;
- its fields are public bags other code reaches into;
- tests need the whole world built to check one rule;
- reviews always touch it — it is the permanent merge-conflict hub;
- you describe it with "and also" twice (§2.1's test).

The cure is never "split into random pieces": split along the
know/do/refuse seams from §2.1, one reason to change per resulting class.

### 2.6 What responsibilities do not solve

- SRP taken to fragments: one class per method is not responsibility
  design, it is confetti. Cohesion (next lesson) judges whether the
  pieces that remain actually belong together.
- Boundaries do not remove inter-object conversation: the service
  sequence in [`diagrams/`](./diagrams/README.md) is the design working
  as intended, not coupling failure.
- A coordinator is not a loophole: `BoardService` doing storage,
  pricing, and formatting “because it coordinates” is a God Object
  with a flowchart.

---

## 3. Small TypeScript example

The full runnable lab is in
[`examples/task-board/`](./examples/task-board/README.md).

### Step A — The domain object owns its lifecycle

```typescript
export class TaskItem {
  #status: TaskStatus = "todo";

  public start(): void {
    if (this.#status !== "todo") {
      throw new Error(`Task "${this.#title}" cannot be started from "${this.#status}".`);
    }
    this.#status = "in_progress";
  }

  public complete(): void {
    if (this.#status !== "in_progress") {
      throw new Error(`Task "${this.#title}" cannot be completed from "${this.#status}".`);
    }
    this.#status = "done";
  }
}
```

Title/priority validation and read-only getters live here too (Lesson
02's privacy rules, now with a single job attached).

### Step B — The collection creates and answers

```typescript
export class TaskBoard {
  #tasks: TaskItem[] = [];

  public createTask(title: string, priority: TaskPriority): TaskItem {
    const task = new TaskItem(title, priority);

    const duplicate = this.#tasks.some(
      (existing) => existing.title.toLowerCase() === task.title.toLowerCase(),
    );
    if (duplicate) {
      throw new Error(`A task titled "${task.title}" already exists on this board.`);
    }

    this.#tasks.push(task);
    return task;
  }

  public completionRate(): number {
    if (this.#tasks.length === 0) return 0;
    const done = this.#tasks.filter((task) => task.status === "done").length;
    return done / this.#tasks.length;
  }
  // findByTitle, tasksWithStatus, size, copy-out tasks[] likewise
}
```

Creator (creates what it contains) and Information Expert (owns the
list, answers questions about it) — two GRASP questions, one coherent
collection boundary.

### Step C — The coordinator runs one workflow, nothing else

```typescript
export class BoardService {
  #board: TaskBoard;
  #notifier: Notifier;

  public completeTask(title: string): TaskItem {
    const task = this.#board.findByTitle(title);
    if (task === undefined) {
      throw new Error(`No task titled "${title.trim()}" exists on this board.`);
    }

    if (task.status === "todo") {
      task.start();
    }
    task.complete();

    this.#notifier.notify(`Task completed: ${task.title}`);
    return task;
  }
}
```

Storage? Board. Lifecycle? Task. Announcing? Notifier. The service
only sequences them — and fails fast before any announcement when a
step refuses (drawn in
[`diagrams/02-complete-task-sequence.md`](./diagrams/02-complete-task-sequence.md)).

**Read the class diagram as:** "four boundaries, four sentences:
task=lifecycle, board=collection, notifier=announcing,
service=one workflow. Arrows show collaboration, not ownership of
each other's internals."

```mermaid
classDiagram
    class TaskItem {
        -title
        -priority
        -status
        +start() void
        +complete() void
    }
    class TaskBoard {
        -tasks
        +createTask(title, priority) TaskItem
        +findByTitle(title) TaskItem
        +completionRate() number
    }
    class Notifier {
        <<interface>>
        +notify(message) void
    }
    class MessageLogNotifier {
        +notify(message) void
    }
    class BoardService {
        -board
        -notifier
        +completeTask(title) TaskItem
    }
    TaskBoard --> TaskItem : creates and holds
    BoardService --> TaskBoard : asks
    BoardService --> TaskItem : tells
    BoardService --> Notifier : announces via
    Notifier <|.. MessageLogNotifier
```

---

## 4. Alternatives and trade-offs

| Alternative | What it gains | What it costs | Verdict |
|---|---|---|---|
| God `TaskBoardManager` (§1) | One file; no wiring; fast first demo | Every change edits one class; world-sized tests; fused reasons | Rejected: the lesson's disease |
| **Chosen:** four single-responsibility boundaries | Each change lands in one class; pieces test alone; workflow explicit | More files and wiring up front; cross-object flow to trace | Chosen for this lesson |
| Split per method (one class per operation) | Maximal isolation | Confetti classes, relational state homeless, coordination everywhere | Rejected: SRP fragmented into noise — cohesion (next lesson) judges grouping |
| Store tasks in a database-backed service from the start | Persistence solved early | Storage reasons fuse into domain rules before they are understood | Premature: boundaries first, infrastructure at Stage 9/10 |

---

## 5. Guided implementation

Requirements for the guided build (the runnable lab implements exactly this):

1. `TaskItem(title, priority)`: validated; lifecycle
   `todo → in_progress → done` with out-of-order refusals.
2. `TaskBoard`: `createTask` (Creator, duplicate-title rejection),
   copy-out `tasks`, `findByTitle`, `tasksWithStatus`,
   `completionRate` (0 when empty).
3. `Notifier` contract + `MessageLogNotifier` (copy-out messages).
4. `BoardService(board, notifier)`: `completeTask` coordinates
   find → start-if-todo → complete → notify-once, fail-fast.

Build it in small steps:

1. **List the God class's reasons to change** from §1's snippet.
   Group methods by reason — those groups *are* your boundaries.
2. **TaskItem first.** Lifecycle guards alone; test refusals before
   any board exists.
3. **Board second.** Creation + uniqueness + queries/rate.
   *Pause:* why does the board create tasks instead of receiving them?
4. **Notifier contract.** One method; a log implementation for tests.
5. **Service last.** Only sequencing. Predict the notifier log after
   an unknown title (it must stay empty) — then run it.

Final design: [`examples/task-board/src/board-service.ts`](./examples/task-board/src/board-service.ts)
(plus `task-item.ts`, `task-board.ts`, `notifier.ts`) with tests in
[`examples/task-board/tests/task-board.test.ts`](./examples/task-board/tests/task-board.test.ts).
Run from the lab folder:

```powershell
npm install
npm test
npm run typecheck
```

Authoring check at writing time (Node `v24.15.0`, npm `11.12.1`,
TypeScript `^7.0.2`, Vitest `^5.1.2`): **13 tests passed, 0 failed**,
typecheck clean. Re-run it yourself.

---

## 6. Tests

| Boundary | Test(s) |
|---|---|
| `TaskItem` lifecycle | todo → in_progress → done; out-of-order start/complete refused; blank title/bad priority rejected |
| `TaskBoard` collection | create + find; duplicate titles rejected; status queries; completion rate (incl. empty board = 0); snapshot array cannot corrupt the board |
| `BoardService` workflow | completes end-to-end, notifies exactly once; unknown title throws with empty log; double-complete refused without re-notifying |
| Collaborator isolation | `MessageLogNotifier` hands out copies; null board rejected at construction |

Edge cases deliberately covered: case-insensitive title identity,
empty-board rate. Not tested: real email/persistence (the notifier
boundary exists precisely so those stay outside), and report
formatting (a future pure fabrication with its own boundary).

---

## 7. Design decisions and notes

- **Decision made:** split the §1 god class along know/do/refuse seams
  into domain object, collection/Creator, coordinator, and notifier
  collaborator; the board creates its tasks; queries live with the data.
- **Alternatives rejected:** god class, per-method fragmentation,
  premature persistence — reasons in §4.
- **Local note:** [001-task-board-responsibilities](./design-decisions/001-task-board-responsibilities.md)
- **Design review in one breath:** ask "why did this class change?"
  four times in the old design and once per new class — that ratio is
  the whole lesson.

---

## 8. Common mistakes / code smells

- **God Object by accumulation.** Methods accrete (store, rules, IO,
  reports) because each addition was locally convenient. Audit reasons
  to change quarterly, not line counts.
- **SRP confetti.** A class per method/field group with no cohesion —
  splitting is not the goal; single-reason classes that still belong
  together are. (Next lesson: cohesion and coupling.)
- **Coordinator creep.** The service gradually absorbs storage,
  pricing, and formatting “just for this workflow” until it is the god
  class wearing a flowchart. Its diff should stay sequencing-only.
- **Expertise theft.** Computing rates in the service by reaching into
  board internals, instead of asking the board (Information Expert).
  Behavior belongs beside the data it needs.
- **Creator confusion.** Callers `new`ing parts the container must
  police for uniqueness/order — creation belongs with the container
  that enforces those rules.
- **Public bag fields.** `board.tasks.push(...)` from outside bypasses
  creation guards entirely; copy-out arrays still protect the list.
- **Fabrication dumps.** A `Helper`/`ManagerUtils` class collecting
  unrelated leftovers is a god object with better PR. Every helper
  needs its own one-sentence job (Pure Fabrication, used properly).

---

## 9. Recall questions

Try each answer aloud before opening the hint.

1. List three reasons the §1 `TaskBoardManager` changes. What test
   exposes the disease?
   <details><summary>Answer</summary>Lifecycle rules, notification
   wording/delivery, report format (storage too). The test: a change
   to email wording forces edits and re-tests in the same class as
   lifecycle rules — reasons to change are fused.</details>
2. Who should create a `TaskItem`, and which GRASP question says so?
   <details><summary>Answer</summary>The board (Creator): it aggregates
   tasks and enforces title uniqueness, so creation sits with it via
   `createTask`.</details>
3. Completion rate: service or board? Which principle decides?
   <details><summary>Answer</summary>The board — Information Expert.
   It owns the task list the rate is computed from.</details>
4. `BoardService.completeTask` grows a CSV export method “while we're
   here.” Diagnose.
   <details><summary>Answer</summary>Coordinator creep toward a God
   Object: formatting/export is a separate reason to change; give it
   its own boundary (a reporter) or leave it out of the service.</details>
5. Small modification: notifications must also go to a second channel.
   Boundary answer in one sentence?
   <details><summary>Answer</summary>Another `Notifier` implementation
   (or a notifier that itself delegates to several) behind the same
   contract — `BoardService` and the domain classes stay untouched.</details>

Then do the exercise:
[01-warehouse-inventory](./exercises/01-warehouse-inventory.md) — split a
warehouse god class the same way. Its complete reference solution is
always in
[`solutions/`](../../../solutions/01-object-oriented-design/02-responsibilities-and-boundaries/01-warehouse-inventory/README.md).

---

## 10. Further reading and references

- [GRASP](../../../reference/design-principles/grasp.md) — Information
  Expert, Creator, Controller, Pure Fabrication used in §2.4
- [SOLID](../../../reference/design-principles/solid.md) — SRP formalized
  in Stage 3
- [Glossary](../../../docs/glossary/glossary.md) — cohesion, coupling,
  SRP terms
- [Learning method](../../../docs/overview/learning-method.md) — Guided
  Mode and what counts as understanding
- Previous lesson: [01-object-oriented-thinking](../01-object-oriented-thinking/README.md)
- Next lesson: [03-cohesion-and-coupling](../03-cohesion-and-coupling/README.md)

## Completion check

- [ ] I can list reasons-to-change for a class without reading its code.
- [ ] I can split a god class along know/do/refuse seams.
- [ ] I can name which boundary kind each class is (domain/collection/
      coordinator/collaborator).
- [ ] I ran the tests and can explain fail-fast/no-notify proofs.
- [ ] I reviewed coordinator-creep and fabrication-dump risks.
- [ ] I completed the exercise without copying the task-board solution.
