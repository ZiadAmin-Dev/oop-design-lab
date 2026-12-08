# Diagram 02 — One Alarm Check (Sequence)

**Question this diagram answers:** who sends what to whom when the policy
checks once — and which arrows would a concrete-wired version add?

```mermaid
sequenceDiagram
    autonumber
    actor Event as tick / smoke event
    participant Policy as policy (AlarmSystem)
    participant Sensor as sensor (SmokeSensor)
    participant Device as device (AlarmDevice)

    Event->>Policy: checkAndAlarm()
    Policy->>Sensor: smokeDetected()
    Sensor-->>Policy: boolean
    alt no smoke
        Policy-->>Event: false, device never asked
    else smoke detected
        Policy->>Device: activate()
        Device-->>Policy: activated
        Policy-->>Event: true
    end
```

**Read it as:** two contract hops, in policy order. The policy owns the
*decision sequence*; sensor and device own their mechanisms. A
concrete-wired version would add arrows `Policy → Siren` and
`Policy → ManualSmokeSensor` (and their transitive wiring) — every one
a ripple when hardware changes. Here both arrows land on contracts
defined beside the policy itself.

**Back to the lesson:** [Lesson §3 — the policy sequencer](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
