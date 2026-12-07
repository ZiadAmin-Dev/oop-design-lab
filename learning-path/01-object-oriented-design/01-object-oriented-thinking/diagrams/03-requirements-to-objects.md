# Diagram 03 — From Requirements to Objects (Method Flowchart)

**Question this diagram answers:** what repeatable steps turn requirement
sentences into a first object design? Read top to bottom; each box is one
filter, and candidates may exit at several of them.

```mermaid
flowchart TB
    Req["Requirement sentences<br/>(who does what, with what)"]
    Nouns["Underline candidate nouns and verbs<br/>they are hints, not classes"]
    Filter["For each candidate ask:<br/>actor? value? external system?"]
    Resp["Assign responsibilities:<br/>what does it know, do, refuse?"]
    Collab["Draw collaborators:<br/>who sends which message to whom"]
    Classes["First classes + public interface<br/>(behavior, not just fields)"]
    Req --> Nouns
    Nouns --> Filter
    Filter --> Resp
    Resp --> Collab
    Collab --> Classes
```

**Read it as:** requirements mention many nouns — *customer, latte,
order, discount, receipt, Tuesday* — but most filtered candidates are not
classes: the customer is an actor sending messages, the price is a value,
Tuesday is irrelevant. What survives the filters earns responsibilities
(know/do/refuse), then collaborators, then classes. The output is a
behavior-first sketch, not a noun list with getters and setters.

**Back to the lesson:** [Lesson §2 — identifying objects](../README.md#2-concept-explanation).
