# Diagram 03 — Choosing the Honest Relationship (Decision Flowchart)

**Question this diagram answers:** given two classes A and B, which
relationship type tells the truth? Walk the questions in order; stop at
the first honest **yes**.

```mermaid
flowchart TB
    Start["A and B<br/>are candidates"]
    Isa{"Is every A<br/>a behavioral B?"}
    Owns{"Does A create B and<br/>own B's whole lifecycle?"}
    Holds{"Does A hold B beyond<br/>one operation?"}
    Uses{"Does A use B only<br/>during one operation?"}
    Gen["Generalization<br/>(inheritance)"]
    Comp["Composition<br/>A *-- B"]
    Agg["Aggregation / Association<br/>A o-- B or A --> B"]
    Dep["Dependency<br/>A ..> B (Uses-A)"]
    None["No relationship<br/>coincidence is not coupling"]
    Start --> Isa
    Isa -->|yes| Gen
    Isa -->|no| Owns
    Owns -->|yes| Comp
    Owns -->|no| Holds
    Holds -->|yes| Agg
    Holds -->|no| Uses
    Uses -->|yes| Dep
    Uses -->|no| None
```

**Read it as:** five exits, ordered by strength of commitment. Is-A is
the strongest claim (substitutability forever); composition adds
lifecycle ownership; aggregation/association hold independent parts;
dependency is temporary use; and "none" is a real answer — most noun
pairs are not relationships at all until a responsibility demands one
(Stage 1, Lesson 01's filtering). When torn between two exits, prefer
the *weaker* one that stays truthful: weaker links ripple less.

**Back to the lesson:** [Lesson §2 — the taxonomy](../README.md#2-concept-explanation).
