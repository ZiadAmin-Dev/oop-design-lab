# Diagram 03 — Train-Wreck Chain vs. One-Hop Messages (Flowchart)

**Question this diagram answers:** why does `a.b().c().d()` break when
internals move, while hop-by-hop messages survive? Read the two halves
separately; each caption says what changed.

**The chain: one caller depends on every internal hop.**

```mermaid
flowchart LR
    Caller["caller"]
    House["house"]
    Room["room<br/>(was: list index 0)"]
    Lights["lights[0]<br/>(was: direct bulbs)"]
    Bulb["bulb.turnOn()"]
    Caller -->|"getRoom().getLights()[0].turnOn()"| House
    House --> Room
    Room --> Lights
    Lights --> Bulb
```

Caption: the caller knows the house *contains* rooms, rooms *expose*
light lists, and index 0 is the ceiling light. Reorganize rooms into
floors, or lights into groups, and every chain caller breaks at once —
the caller was coupled to three structures it never owned.

**One hop at a time: each object answers to its neighbour only.**

```mermaid
flowchart LR
    Caller2["caller"]
    Ctrl["controller<br/>turnOnRoomLights(name)"]
    Room2["room<br/>turnOnAllLights()"]
    Bulbs2["each light<br/>turnOn()"]
    Caller2 --> Ctrl
    Ctrl --> Room2
    Room2 --> Bulbs2
```

Caption: the caller depends on one promise (`turnOnRoomLights`), the
controller on one (`turnOnAllLights`). Room↔light structure can change
freely behind `Room`; controller and caller never notice.

**Back to the lesson:** [Lesson §2 — Law of Demeter](../README.md#2-concept-explanation).
