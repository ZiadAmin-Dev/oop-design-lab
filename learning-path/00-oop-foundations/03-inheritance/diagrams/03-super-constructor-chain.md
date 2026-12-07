# Diagram 03 — The Super() Constructor Chain (Flowchart)

**Question this diagram answers:** when `new PdfToTextConverter()` runs,
what executes in what order — and why must `super(...)` come before `this`?
Read the steps in order; each caption says what changed.

**Step 1 — Subclass code before `super()` may validate, never touch `this`.**

```mermaid
flowchart LR
    New["new PdfToTextConverter()"] --> Pre["subclass pre-super statements<br/>(validation only, no this)"]
```

**Step 2 — `super(...)` runs the base constructor: shared invariants first.**

```mermaid
flowchart LR
    Pre["PdfToTextConverter constructor"] --> Super["super(PDF, TXT)"]
    Super --> Base["DocumentConverter constructor<br/>format guards, then assign shared state"]
```

**Step 3 — Control returns to the subclass to finish its own state.**

```mermaid
flowchart LR
    Base["base state ready"] --> Sub["subclass captures its own fields"]
    Sub --> Ready["fully built subtype object"]
```

**Read the chain as:** construction flows *up* first (subclass hands fixed
values to the base, the base enforces shared invariants), then *down*
(subclass finishes its specific state). That is why a failed base guard
rejects every subclass uniformly, and why appliance-style exercises
validate their own fields before `super()` — invalid creations never
reach the base at all.

**Back to the lesson:** [Lesson §2 — inheritance mechanics](../README.md#2-concept-explanation).
