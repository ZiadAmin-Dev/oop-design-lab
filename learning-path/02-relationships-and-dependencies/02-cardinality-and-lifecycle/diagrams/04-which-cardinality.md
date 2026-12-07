# Diagram 04 — Picking the Cardinality (Flowchart)

**Question this diagram answers:** given two concepts A and B, how many
of each may legitimately link — and does the link deserve its own class?

```mermaid
flowchart TB
    Start["A and B<br/>are candidates"]
    ManyA{"Can one A link to<br/>many B at once?"}
    ManyB{"Can one B link to<br/>many A at once?"}
    Facts{"Does the link<br/>carry its own facts?"}
    OneToOne["1:1<br/>merge, split, or<br/>unique-linked pair"]
    OneToMany["1:N<br/>collection on the one side"]
    LinkObj["M:N with LINK OBJECT<br/>Enrollment / Assignment"]
    PlainMN["M:N bare lists<br/>only if link is fact-free"]
    Start --> ManyA
    ManyA -->|no| ManyB
    ManyA -->|yes| ManyB
    ManyB -->|no| OneToMany
    ManyB -->|yes| Facts
    ManyA -->|no via ManyB no| OneToOne
    Facts -->|yes| LinkObj
    Facts -->|no| PlainMN
```

**Read it as:** ask "many on this side?" for both ends. Many×many with
facts on the link (term, grade, role, assigned-at) is the classic
link-object shape — two lists alone cannot hold those facts honestly.
Many×one is a collection owned by the one side. One×one is a merge/split
decision: if both facts always live/die together, they may be one class;
if access patterns or lifecycles separate them, keep two classes with a
unique link. When in doubt, the link object is the safest M:N default:
it gives uniqueness, capacity, and lifecycle one enforceable home.

**Back to the lesson:** [Lesson §2 — cardinality shapes](../README.md#2-concept-explanation).
