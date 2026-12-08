# Diagram 03 — Depend Toward Stability (Flowchart)

**Question this diagram answers:** if arrows point dependent → dependee,
which direction keeps change ripples small? Read the two halves
separately; each caption says what changed.

**Volatile depends on stable: ripples stop at the contract.**

```mermaid
flowchart TB
    Core["stable core<br/>ReportService"]
    Contract["small contracts<br/>DataSource / Formatter / Sender"]
    Impls["volatile implementations<br/>files, APIs, channels"]
    Impls --> Contract
    Contract --> Core
```

Caption: implementations depend *inward* on stable promises; the core
depends on the same promises and on nothing volatile. A carrier swap,
file-format change, or new channel edits only the outer boxes.

**Stable depends on volatile: ripples flood the core.**

```mermaid
flowchart TB
    Core2["stable core<br/>ReportService"]
    CsvLib["CSV parser<br/>(today)"]
    SmtpLib["SMTP client<br/>(today)"]
    Core2 --> CsvLib
    Core2 --> SmtpLib
```

Caption: arrows point the other way — the core now breaks whenever a
parser or transport changes, and tests must drag real mechanisms along.
Same boxes, opposite arrows, opposite change cost. Dependency
*inversion* (Stage 3) is simply drawing the first picture on purpose.

**Back to the lesson:** [Lesson §2 — direction and stability](../README.md#2-concept-explanation).
