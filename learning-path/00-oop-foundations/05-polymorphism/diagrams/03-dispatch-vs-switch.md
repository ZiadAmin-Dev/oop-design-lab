# Diagram 03 — Dispatch vs. Type-Switch (Flowchart)

**Question this diagram answers:** why move behavior into objects instead
of switching on their kind at every call site? Read the two halves
separately; each caption says what changed.

**Type-switch at the call site: behavior is copied apart from the objects.**

```mermaid
flowchart TB
    Call1["caller 1: if email... else if sms..."]
    Call2["caller 2: if email... else if sms..."]
    Call3["caller 3: if email... else if sms..."]
    NewKind["new channel kind<br/>= edit every caller"]
    Call1 --> NewKind
    Call2 --> NewKind
    Call3 --> NewKind
```

Caption: a new kind forces edits everywhere the switch lives, and every
caller must remember every branch correctly forever.

**Polymorphic dispatch: behavior travels with the object.**

```mermaid
flowchart TB
    Send["caller: channel.send(...)"]
    Actual["actual object's send()<br/>decided at run time"]
    NewObj["new channel kind<br/>= new object, zero caller edits"]
    Send --> Actual
    NewObj --> Actual
```

Caption: callers stay ignorant of kinds. A new implementation of the
contract joins by being passed in — the open/closed flavor of
polymorphism, proved in the lab tests with a carrier-pigeon fake.

**Back to the lesson:** [Lesson §2 — runtime dispatch](../README.md#2-concept-explanation).
