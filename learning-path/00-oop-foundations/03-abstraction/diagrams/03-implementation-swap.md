# Diagram 03 — Swapping Implementations Behind One Contract (Flowchart)

**Question this diagram answers:** what changes, and what provably does
not, when the implementation behind an abstraction is replaced?

```mermaid
flowchart TB
    Contract["KeyValueStore<br/>set / get / delete / has"]
    MapImpl["MapKeyValueStore<br/>entries in a Map"]
    ArrayImpl["ArrayKeyValueStore<br/>entries in a plain array"]
    Fake["test fake object literal<br/>fixed answers"]
    Settings["Settings<br/>uses the contract only"]
    MapImpl --> Contract
    ArrayImpl --> Contract
    Fake --> Contract
    Contract --> Settings
```

**Read it as:** three arrows point *into* one contract; one arrow leaves
it toward the caller. Replacing a hash map with a linear array — or with
a test fake — changes nothing downstream of the contract: identical
behavior, identical caller code, identical tests passing against every
implementation. The exercise repeats the same shape for book search:
linear scan today, inverted index tomorrow, catalog untouched.

**Back to the lesson:** [Lesson §2 — stability of the contract](../README.md#2-concept-explanation).
