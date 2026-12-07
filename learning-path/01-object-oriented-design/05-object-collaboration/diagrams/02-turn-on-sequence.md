# Diagram 02 — One Message, Three Hops (Sequence)

**Question this diagram answers:** who sends what to whom, in what order,
when the controller turns on a room's lights? Each object talks only to
the next one — nobody reaches through anybody else.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Controller as controller (HouseController)
    participant Room as room (Room)
    participant Lights as lights (SmartLight...)

    User->>Controller: turnOnRoomLights("Living Room")
    Controller->>Controller: find room by name
    alt room not found
        Controller-->>User: throws Error, no light is asked
    else room found
        Controller->>Room: turnOnAllLights()
        loop each light in the room
            Room->>Lights: turnOn()
        end
        Room-->>Controller: lights-on count
        Controller-->>User: lights-on count
    end
```

**Read it as:** three hops, each between neighbours. The user names a
room; the controller finds it and sends one message; the room sends one
message per light. If rooms later store lights differently (groups,
scenes), only `Room` changes — the controller's arrows stay identical.
That hop-by-hop discipline is the Law of Demeter made visible.

**Back to the lesson:** [Lesson §3 — one hop at a time](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
