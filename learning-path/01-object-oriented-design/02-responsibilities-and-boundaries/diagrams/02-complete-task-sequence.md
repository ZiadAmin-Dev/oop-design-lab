# Diagram 02 — Completing a Task Across Boundaries (Sequence)

**Question this diagram answers:** who sends what to whom, in what order,
when `BoardService.completeTask` runs — and who does *not* do the work?

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Service as service (BoardService)
    participant Board as board (TaskBoard)
    participant Task as task (TaskItem)
    participant Notifier as notifier

    User->>Service: completeTask("Write report")
    Service->>Board: findByTitle("Write report")
    Board-->>Service: task (or undefined)
    alt task not found
        Service-->>User: throws Error, notifier never asked
    else task found
        Service->>Task: start() [if todo]
        Service->>Task: complete()
        Task-->>Service: done
        Service->>Notifier: notify("Task completed: ...")
        Service-->>User: completed task
    end
```

**Read it as:** the service only *coordinates*: ask the board, tell the
task, announce once. Storage and queries belong to the board, lifecycle
rules to the task, announcement wording/delivery to the notifier. If
any step refuses, the flow stops before the announcement — the tests
prove the notifier's log stays empty on failure.

**Back to the lesson:** [Lesson §3 — split responsibilities](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
