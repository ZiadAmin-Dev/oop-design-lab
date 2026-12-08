# Diagram 03 — Choosing an Injection Form (Flowchart)

**Question this diagram answers:** given one dependency, which form
fits? Ask the three questions in order; the first “yes” wins.

```mermaid
flowchart TD
    Q1{"Required for every<br/>operation?"}
    Q1 -- yes --> C["CONSTRUCTOR injection<br/>fail-fast, immutable,<br/>object complete at birth"]
    Q1 -- no --> Q2{"Optional — the<br/>operation works without it?"}
    Q2 -- yes --> P["PROPERTY injection (setter)<br/>attach after construction;<br/>absent is a legal state"]
    Q2 -- no --> Q3{"Chosen per call /<br/>used by one operation?"}
    Q3 -- yes --> M["METHOD injection<br/>parameter of the operation;<br/>nothing stored on the object"]
    Q3 -- no --> R["Reconsider: usually<br/>constructor — or the<br/>dependency does not belong"]
    C --> Done["Wire it in the<br/>Composition Root"]
    P --> Done
    M --> Done
```

Caption: the forms differ in *when the object becomes usable*, not in
virtue. Constructor = complete at birth; property = legally partial,
then completed; method = never stored, supplied at the moment of use.
Choosing by these questions — not by habit — is the skill (§2.3).

**Back to the lesson:** [Lesson §2 — the three forms](../README.md#2-concept-explanation).
