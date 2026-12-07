# Diagram 04 — Television Off/On States (State Machine)

**Question this diagram answers:** how does allowed behavior depend on the
television's current state? This is the worker's lifecycle; the remote's
guards mirror it.

```mermaid
stateDiagram-v2
    [*] --> Off
    Off --> On : turnOn()
    On --> Off : turnOff()
    On --> On : channelUp() / channelDown()
    On --> On : setVolume(v) [valid]
    Off --> [*] : discarded
    On --> [*] : discarded
```

**Read it as:** a new television is `Off`: channel and volume messages
are refused there. `turnOn()` moves it to `On`, where channel/volume
messages are self-transitions (state values change, the state does not).
`turnOff()` returns to `Off`. Refused messages are not transitions —
they throw and change nothing, at both the TV and the remote layer.

**Back to the lesson:** [Lesson §6 — tests](../README.md#6-tests). Notation:
[state machine reference](../../../../reference/uml/state-machine-diagrams.md).
