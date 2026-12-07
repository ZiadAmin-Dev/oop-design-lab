# Design Decision 001: Task Board Responsibility Split for Stage 1 Lesson 02

- Status: Accepted (for this learning lab)
- Date: 2026-12-07
- Supersedes: none

## Context

Stage 1 Lesson 02 must teach object-level SRP, responsibility assignment,
class boundaries, and God Object avoidance — runnable, so every boundary
claim is testable. The starting point is a plausible `TaskBoardManager`
fusing storage, lifecycle rules, queries, notifications, and reporting.
The split must follow know/do/refuse seams, not arbitrary file count.

## Decision

Split along four boundary kinds:

- `TaskItem` (domain object): title/priority validation and the
  todo → in_progress → done lifecycle with out-of-order refusals;
- `TaskBoard` (collection/Creator + Information Expert): creates tasks
  via `createTask` (duplicate titles rejected), copy-out task lists,
  find/status queries, completion rate;
- `Notifier` (pure-fabrication collaborator): one-method announcement
  contract; `MessageLogNotifier` records messages with copy-out reads;
- `BoardService` (coordinator): only the complete-a-task workflow —
  find, start-if-todo, complete, notify once — fail-fast, storing and
  computing nothing.

## Alternatives considered

| Option | Why not chosen |
|---|---|
| Keep the god `TaskBoardManager` | Four reasons to change fused in one class; world-sized tests; permanent merge hub |
| Split per method into many tiny classes | Confetti fragmentation; relational state homeless; cohesion destroyed |
| Board receives externally created tasks | Creator responsibility lost: uniqueness/order guards would live in callers |

## Consequences

- **Gains:** each change type (lifecycle, queries, wording, workflow)
  lands in exactly one class; pieces test alone; fail-fast observable
  via the notifier log.
- **Costs / limits:** more files/wiring up front; service must be
  policed against coordinator creep; returned task objects are shared
  by design (collaboration), so board invariants rely on task guards.
- **Follow-ups:** Lesson 03 formalizes cohesion/coupling judgments
  about these boundaries; Stage 3 formalizes SRP and GRASP Creator/
  Controller/Information Expert fully.

## Related

- Lesson: [../README.md](../README.md)
- Example: [../examples/task-board/README.md](../examples/task-board/README.md)
- Diagrams: [../diagrams/README.md](../diagrams/README.md)
