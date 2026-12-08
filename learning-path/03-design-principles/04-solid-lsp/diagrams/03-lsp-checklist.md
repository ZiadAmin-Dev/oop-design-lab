# Diagram 03 — The Substitutability Checklist (Flowchart)

**Question this diagram answers:** before a new subtype joins a hierarchy,
which four promises must it pass — and what happens at each failure?

```mermaid
flowchart TB
    Candidate["candidate subtype<br/>wants to extend the base"]
    Pre{"Preconditions:<br/>refuses any input the<br/>base accepts?"}
    Post{"Postconditions:<br/>delivers at least what<br/>the base promises?"}
    Inv{"Invariants:<br/>base-true statements<br/>stay true?"}
    Hist{"History:<br/>base-legal call sequences<br/>stay sane?"}
    Pass["PASS: substitutable<br/>join the hierarchy"]
    Fail["FAIL: redesign contract,<br/>move subtype, or compose"]
    Candidate --> Pre
    Pre -->|no refusal added| Post
    Pre -->|yes| Fail
    Post -->|delivers| Inv
    Post -->|weakened| Fail
    Inv -->|preserved| Hist
    Inv -->|broken| Fail
    Hist -->|sane| Pass
    Hist -->|surprises| Fail
```

**Read it as:** four gates in order. The square/rectangle trap fails at
Invariants+History (mutable setters); a penguin forced under a
`fly()`-promising base fails at Postconditions; a subtype refusing
zero-hour pays fails at Preconditions. Passing all four is what
"behaves like the base everywhere" actually costs — and the lab's
contract-loop test automates the gates for shapes.

**Back to the lesson:** [Lesson §2 — the four promises](../README.md#2-concept-explanation).
