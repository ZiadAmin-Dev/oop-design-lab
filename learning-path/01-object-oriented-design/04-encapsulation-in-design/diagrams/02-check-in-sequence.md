# Diagram 02 — Check-In by Telling (Sequence)

**Question this diagram answers:** who sends what to whom when a member
checks in — and who makes the entry decision?

```mermaid
sequenceDiagram
    autonumber
    actor Member
    participant Desk as desk (FrontDesk)
    participant Membership as membership (Membership)

    Member->>Desk: checkIn("Nadia")
    Desk->>Desk: find membership by name
    alt not found
        Desk-->>Member: throws Error (not registered)
    else found
        Desk->>Membership: enterGym()
        alt membership is active
            Membership-->>Desk: "Welcome, Nadia!"
            Desk-->>Member: "Welcome, Nadia!"
        else frozen or cancelled
            Membership-->>Desk: throws Error (entry denied)
            Desk-->>Member: error propagates, nothing admitted
        end
    end
```

**Read it as:** the desk never asks `status` in order to decide — it
*tells* the membership to admit its member, and the membership applies
its own state rule. The decision (and its wording) lives with the state
it governs; the desk only finds the right object and forwards. Compare
the Ask version in Lesson §1, where the desk would read status, days,
and plan limits and decide itself.

**Back to the lesson:** [Lesson §3 — enterGym by telling](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
