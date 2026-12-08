# Diagram 03 — The GRASP Assignment Map (Flowchart)

**Question this diagram answers:** for each responsibility in the checkout
lab, *which GRASP question assigned it there?* Read left (question) to
right (owner). This is the lesson's method in one picture.

```mermaid
flowchart LR
    subgraph Questions["GRASP questions"]
        Q1["Who has the<br/>information?"]
        Q2["Who contains /<br/>closely uses it?"]
        Q3["Who handles<br/>this system event?"]
        Q4["What varies<br/>behind a boundary?"]
        Q5["No domain owner<br/>fits — who helps?"]
    end
    subgraph Owners["Assigned owners in the lab"]
        O1["Order<br/>subtotal + lines"]
        O2["Order creates<br/>its OrderLines"]
        O3["PlaceOrderService<br/>checkout workflow"]
        O4["PaymentProvider<br/>contract + impls"]
        O5["OrderIdGenerator<br/>sequential ids"]
    end
    Q1 -->|Information Expert| O1
    Q2 -->|Creator| O2
    Q3 -->|Controller| O3
    Q4 -->|Protected Variations| O4
    Q5 -->|Pure Fabrication| O5
```

**Read it as:** responsibilities are *assigned by answering questions*,
not by class-name hunting. Information Expert sends subtotal to the
order; Creator sends line creation to the order that contains them;
Controller sends the whole checkout event to the service; Protected
Variations sends payment volatility behind a contract; Pure Fabrication
invents the id generator because no domain object should own sequencing.
Low Coupling and High Cohesion are the *consequences* checked afterwards
(§2 of the lesson), and Indirection is the repository/formatter seams
that keep the Controller's arrows on contracts.

**Back to the lesson:** [Lesson §2 — nine principles, one method](../README.md#2-concept-explanation).
