# Diagram 02 — Delegating a Channel Press (Sequence)

**Question this diagram answers:** who sends what to whom, in what order,
for one remote press — on and off? Notice the guard: while off, the
message never reaches the television.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Remote as remote (RemoteControl)
    participant TV as tv (Television)

    alt television is on
        User->>Remote: pressChannelUp()
        Remote->>Remote: already on? continue
        Remote->>TV: channelUp()
        TV-->>Remote: new channel
        Remote-->>User: new channel
    else television is off
        User->>Remote: pressChannelUp()
        Remote-->>User: throws Error (turn on first)
        Note over TV: television is never asked
    end
```

**Read it as:** the user presses buttons on the remote; the remote either
refuses with a user-level message (off) or forwards the press to the
television and returns its resulting state (on). The remote owns no
channel state — every press reads/writes through the TV, which is why
direct changes on the TV are immediately visible to the next press
(a behavior the lab tests prove).

**Back to the lesson:** [Lesson §3 — films of delegation](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
