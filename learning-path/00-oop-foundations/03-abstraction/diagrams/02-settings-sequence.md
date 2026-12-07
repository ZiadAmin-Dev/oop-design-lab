# Diagram 02 — Saving a Theme Through the Store Abstraction (Sequence)

**Question this diagram answers:** who sends what to whom when settings
save a theme — and where is the actual storage? (Nowhere in the settings
code. That absence is the diagram's point.)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Settings as settings (Settings)
    participant Store as store (KeyValueStore)

    User->>Settings: saveTheme("ocean")
    Settings->>Settings: theme non-blank? trim it
    Settings->>Store: set("theme", "ocean")
    Store-->>Settings: stored
    Settings-->>User: saved
    User->>Settings: theme()
    Settings->>Store: get("theme")
    Store-->>Settings: "ocean"
    Settings-->>User: "ocean"
```

**Read it as:** the user talks only to `Settings`. Settings validates its
own input, then asks its store collaborator to remember a named value.
Whether that store is a `Map`, an array, or a test fake never appears —
callers see *settings*, never *storage mechanism*.

**Back to the lesson:** [Lesson §3 — settings programmed to the contract](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
