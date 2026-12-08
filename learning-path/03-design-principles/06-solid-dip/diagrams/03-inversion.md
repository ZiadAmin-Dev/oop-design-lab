# Diagram 03 — The Inversion, Pictured (Flowchart)

**Question this diagram answers:** what exactly flips when dependencies
are inverted? Read the two halves separately; each caption names the
arrow that changed direction's *meaning*.

**Before: policy depends on details.**

```mermaid
flowchart LR
    Policy1["high-level policy<br/>AlarmSystem"]
    Siren["Siren<br/>(concrete hardware)"]
    Manual["ManualSmokeSensor<br/>(concrete source)"]
    Policy1 --> Siren
    Policy1 --> Manual
```

Caption: arrows run policy → detail. Swap the siren for a strobe and the
policy file is edited; test the policy and you drag hardware-shaped
objects along. Change radius = policy + every wiring site.

**After: details depend on the policy's contracts.**

```mermaid
flowchart LR
    Policy2["high-level policy<br/>AlarmSystem"]
    Contracts["SmokeSensor / AlarmDevice<br/>(policy-owned contracts)"]
    Impls["Siren / StrobeLight<br/>ManualSmokeSensor / fakes"]
    Impls --> Contracts
    Contracts --> Policy2
```

Caption: implementation arrows point *inward*. Hardware swaps and test
fakes change only the outer boxes; the policy — the thing you least want
to reopen — is untouched. That arrow flip, owned by the policy side,
is the Dependency Inversion Principle in one picture.

**Back to the lesson:** [Lesson §2 — inversion, precisely](../README.md#2-concept-explanation).
