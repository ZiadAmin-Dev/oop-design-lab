# Diagram 03 — Fragile Base Ripples (Flowchart)

**Question this diagram answers:** why does a careless base-class change
break subclasses that nobody edited? Read the chain top to bottom.

```mermaid
flowchart TB
    Change["base change: constructor now calls<br/>monthlyPay() to log a preview"]
    Trap["subclass fields for pay<br/>are not initialized yet"]
    Crash["override reads uninitialized state<br/>wrong pay or crash"]
    Ripple["every subtype breaks<br/>salaried, hourly, commissioned"]
    Change --> Trap
    Trap --> Crash
    Crash --> Ripple
```

**Read it as:** the base constructor ran *before* subclass fields existed,
so the override it called read empty state. No subclass file changed —
all of them broke. That is the fragile base class: protected/overridable
surfaces are promises to subclasses, and changing *when* or *how often*
they are called is a breaking API change. Defenses: never call overridable
methods from constructors, keep hooks few and documented, and treat base
changes as public-API changes with regression tests per subtype.

**Back to the lesson:** [Lesson §2 — fragile bases](../README.md#2-concept-explanation).
