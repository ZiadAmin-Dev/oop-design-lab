# Diagram 02 — Broadcast Dispatch (Sequence)

**Question this diagram answers:** who sends what to whom, in what order,
when `Notifier.broadcast` runs — and where is the type-switch? (There is
none. That is the point.)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Notifier as notifier
    participant Channel1 as channel 1 (actual object)
    participant Channel2 as channel 2 (actual object)

    User->>Notifier: broadcast(recipient, message)
    loop each channel in order
        Notifier->>Channel1: send(recipient, message)
        Channel1-->>Notifier: formatted result 1
        Notifier->>Channel2: send(recipient, message)
        Channel2-->>Notifier: formatted result 2
    end
    Notifier-->>User: results array
```

**Read it as:** the notifier repeats ONE call shape. It never branches on
channel kinds; each actual object answers `send` with its own behavior
(email formatting, SMS formatting, a test fake's recording). The loop
body is identical for every channel yet the behavior differs per object —
runtime dispatch (dynamic dispatch / polymorphism) in one picture. If a
channel throws (bad recipient shape), the broadcast stops there:
fail-fast, no partial results array is returned by our implementation.

**Back to the lesson:** [Lesson §3 — dispatch through the contract](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
