# Diagram 03 — Runtime Dispatch in Three Static Steps (Flowchart)

**Question this diagram answers:** how does a call through a base-typed
reference end up in a subclass method? Read the three small diagrams in
order; each caption says what changed. (Progressive static steps, per the
authoring toolkit — no animation needed.)

**Step 1 — The reference is base-typed; the object is not.**

```mermaid
flowchart LR
    Ref["converter : DocumentConverter<br/>(the declared type)"]
    Obj["actual object: PdfToTextConverter<br/>(created with new)"]
    Ref --> Obj
```

A variable's *declared* type can be the base class while the object it
points to is a subclass instance. The declared type is what the compiler
allows callers to say; the actual object decides what happens at run time.

**Step 2 — The call enters the base template.**

```mermaid
flowchart LR
    Call["converter.convert(doc)"] --> Template["DocumentConverter.convert<br/>validate, readMetadata, ..."]
    Template --> Hook["this.convertContent(content)"]
```

`convert` is written once in the base class. Inside it, `this` still
refers to the actual subclass object — so the next step dispatches there.

**Step 3 — Dispatch lands on the overriding method.**

```mermaid
flowchart LR
    Hook["this.convertContent(content)"] --> Pdf["PdfToTextConverter.convertContent<br/>strips the %PDF header"]
    Hook --> Docx["DocxToPdfConverter.convertContent<br/>adds a %PDF header"]
```

Same call site, different behavior per actual object: that is runtime
dispatch (dynamic dispatch / polymorphism). The base class code does not
change when a new converter subclass is added.

**Back to the lesson:** [Lesson §2 — overriding and runtime dispatch](../README.md#2-concept-explanation).
