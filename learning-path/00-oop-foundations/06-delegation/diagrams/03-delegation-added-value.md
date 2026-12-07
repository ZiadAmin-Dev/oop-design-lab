# Diagram 03 — What a Good Delegator Adds (Flowchart)

**Question this diagram answers:** beyond forwarding, what does the
delegating object contribute? Follow one press top to bottom.

```mermaid
flowchart TB
    Press["user press arrives<br/>at the delegator"]
    Guard["check preconditions<br/>(is the TV on?)"]
    Refuse["refuse with a user-level error<br/>work stops here"]
    Delegate["forward the message<br/>to the worker"]
    Work["worker does its job<br/>(TV changes channel)"]
    Return["return the worker's result<br/>ready to display"]
    Press --> Guard
    Guard -->|not ready| Refuse
    Guard -->|ready| Delegate
    Delegate --> Work
    Work --> Return
```

**Read it as:** pure forwarding (press → worker) would add nothing. The
value lives in the guard before the forward and in returning the
worker's outcome: context checks, fail-fast refusal, and result
packaging. Our second lab pattern — the caching fetcher — uses the same
shape: check cache → delegate on miss → store and return.

**Back to the lesson:** [Lesson §2 — delegation with added value](../README.md#2-concept-explanation).
