# Diagram 03 — Smell → Principle Map (Flowchart)

**Question this diagram answers:** the §1 first version had eight smells.
Which principle answers each one? Read each vertical chain top to bottom.

```mermaid
flowchart TD
    S1["ReferenceBook extends Book<br/>subclass pile for loan kinds"] --> P1["Composition<br/>over Inheritance"]
    S2["new InMemoryRepository inside<br/>the lending class"] --> P2["Program<br/>to an Interface"]
    S3["caller chains<br/>loan.book.title and policy internals"] --> P3["Least<br/>Knowledge"]
    S4["trim/blank guard copied<br/>into every class"] --> P4["DRY"]
    S5["fine engine and email templates<br/>built before anyone asked"] --> P5["KISS + YAGNI"]
    S6["one god class storing, lending,<br/>charging and formatting"] --> P6["Separation<br/>of Concerns"]
    S7["renew resets due date<br/>from an ambiguous today"] --> P7["Least<br/>Surprise"]
```

Caption: no chain is a law by itself. KISS + YAGNI answer the speculative
engine together (simplest thing now; build the rest when asked) — and
both press *against* maximal DRY and maximal interface extraction. The
lesson (§2.9) is about balancing the chains, not winning each one.

**Back to the lesson:** [Lesson §2 — the eight principles](../README.md#2-concept-explanation).
