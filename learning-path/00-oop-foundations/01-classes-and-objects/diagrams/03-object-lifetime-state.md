# Diagram 03 — Object Lifetime (State Machine)

**Question this diagram answers:** when is an object born, when is it alive,
and when does it stop being reachable? This is the *object's* lifetime —
not business states like frozen/active, which do not exist in this lesson.

```mermaid
stateDiagram-v2
    [*] --> Alive : new BankAccount(...)
    Alive --> Alive : deposit(amount)
    Alive --> Alive : withdraw(amount)
    Alive --> EligibleForGC : no references remain
    EligibleForGC --> [*]
```

**Read it as:** an object starts when `new BankAccount(...)` runs. While at
least one variable refers to it, it is `Alive` and its methods can be called
again and again (the self-transitions). When the last reference is gone it
becomes eligible for garbage collection and its lifetime ends. There is no
manual "delete" step in TypeScript/JavaScript, and the exact collection
moment is the runtime's business — which is why the tests prove lifetime
through references and aliases, never through GC timing.

**Back to the lesson:** [Lesson §2.5 — lifetime](../README.md#25-lifetime)
and [§2.4 — identity](../README.md#24-identity). Notation:
[state machine diagram reference](../../../../reference/uml/state-machine-diagrams.md).
