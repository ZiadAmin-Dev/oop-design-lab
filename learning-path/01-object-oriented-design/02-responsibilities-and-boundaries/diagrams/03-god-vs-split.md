# Diagram 03 — One God Class vs. Split Responsibilities (Flowchart)

**Question this diagram answers:** what structurally changes when one
class with every job becomes several classes with one job each? Read
the two halves separately; each caption says what moved.

**Before: reasons to change all land in one class.**

```mermaid
flowchart TB
    God["TaskBoardManager<br/>store + lifecycle + queries<br/>+ notify + report"]
    Change1["priority rules change"]
    Change2["notification wording changes"]
    Change3["report format changes"]
    Change1 --> God
    Change2 --> God
    Change3 --> God
```

Caption: lifecycle rules, queries, announcements, and formatting are
fused. Every kind of change edits the same class and risks breaking
the others; tests must construct the whole world to check any piece.

**After: each reason to change has one home.**

```mermaid
flowchart TB
    Service["BoardService<br/>coordinate workflows"]
    Board["TaskBoard<br/>create + find + rates"]
    Task["TaskItem<br/>lifecycle guards"]
    Notifier["Notifier<br/>announce once"]
    Service --> Board
    Service --> Task
    Service --> Notifier
```

Caption: priority/lifecycle rules live in `TaskItem`, collection
questions in `TaskBoard`, announcements behind `Notifier`, and only
workflow sequencing in `BoardService`. A change to notification
wording touches the notifier alone; each piece tests alone.

**Back to the lesson:** [Lesson §2 — responsibilities and boundaries](../README.md#2-concept-explanation).
