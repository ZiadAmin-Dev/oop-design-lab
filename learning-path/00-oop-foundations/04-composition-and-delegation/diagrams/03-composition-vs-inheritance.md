# Diagram 03 — Independent Variation: Hierarchy vs. Composition (Flowchart)

**Question this diagram answers:** with three varying steps (validator,
converter, writer), which structure lets them vary *independently*?
Read the two halves separately; each caption says what changed.

**Inheritance (Lesson 03): combinations multiply into classes.**

```mermaid
flowchart TB
    Base["Converter base<br/>fixed skeleton"]
    A["PDF + strict + plain"]
    B["PDF + strict + shout"]
    C["PDF + lenient + plain"]
    D["DOCX + strict + plain"]
    E["... one subclass per combination"]
    Base --> A
    Base --> B
    Base --> C
    Base --> D
    Base --> E
```

Caption: every new combination of existing choices needs a new subclass,
because the choices are fused into the hierarchy. Two binary choices
already mean four classes; three choices mean eight.

**Composition (this lesson): choices stay in separate boxes.**

```mermaid
flowchart TB
    Pipeline["DocumentPipeline<br/>delegates in order"]
    V["validator<br/>strict or lenient"]
    C["contentConverter<br/>PDF, DOCX, uppercase..."]
    W["outputWriter<br/>plain or shout"]
    Pipeline --> V
    Pipeline --> C
    Pipeline --> W
```

Caption: each choice is made once, in its own object, and combined
freely at assembly time. New variants are new implementations of one
contract — no existing class changes, and no combination classes exist.

**Back to the lesson:** [Lesson §2 — composition vs. inheritance](../README.md#2-concept-explanation)
and [§4 — alternatives](../README.md#4-alternatives-and-trade-offs).
