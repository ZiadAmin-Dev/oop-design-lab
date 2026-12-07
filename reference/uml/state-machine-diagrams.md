# State Machine Diagram Notation

Use a state machine when an object's **allowed behavior depends on its current state**: vending machine, elevator, order, booking, or connection.

## Example: a vending machine

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> HasCredit : insertCoin
    HasCredit --> Dispensing : selectItem [in stock] / dispense
    HasCredit --> Refunding : selectItem [out of stock]
    Dispensing --> Idle : done
    Refunding --> Idle : refunded
    Idle --> [*] : shutdown
```

**In plain English:** the machine starts idle. Inserting a coin moves it to `HasCredit`. A valid selection dispenses the product; an out-of-stock selection refunds the coin. Both paths return to idle. Selecting an item while idle is not a valid transition.

## Core elements

| Element | Mermaid syntax | Meaning |
|---|---|---|
| State | `Idle` | A condition with stable behavior |
| Initial state | `[*] --> Idle` | Where the lifecycle starts |
| Final state | `Idle --> [*]` | Lifecycle ends |
| Transition | `A --> B : event` | Move from one state to another |
| Guard | `event [condition]` | Transition only if the condition is true |
| Action | `event / action` | Work done during the transition |
| Self-transition | `Idle --> Idle : event` | Event handled without changing state |
| Notes | `note right of Idle` | Extra explanation |

## When to use it

- The object rejects events depending on where it is in its lifecycle.
- There are more than two or three meaningful states.
- A boolean flag would need several companion flags.

## When not to use it

- The object has one transient flag, such as `IsDirty`.
- The variation is in the algorithm, not the state — use Strategy.
- You would model every property as a state.

## Common mistakes

- Confusing state with a workflow step owned by an application service.
- Missing invalid transitions, which are important edge cases to test.
- Letting the UI own the state machine while the domain object accepts any transition.

## Related

- [State diagrams lesson](../../learning-path/07-uml-and-diagrams/04-state-machine-diagrams/README.md)
- [State pattern](../../learning-path/05-design-patterns/behavioral/state/README.md)
- [Vending Machine case study](../../case-studies/03-vending-machine/README.md)
