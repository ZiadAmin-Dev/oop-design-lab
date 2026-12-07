# Other UML Diagrams

Class, sequence, and state machine diagrams come first. These four are used occasionally when they answer a specific question. Mermaid does not have a dedicated syntax for every UML diagram type, so flowcharts are used where that is the clearest option.

## Use case diagram

Shows who can do what with the system.

```mermaid
flowchart LR
    subgraph System[Order System]
        UC1[Place order]
        UC2[Track order]
        UC3[Manage stock]
    end
    Customer((Customer)) --> UC1
    Customer --> UC2
    Admin((Admin)) --> UC3
```

**Read it as:** a customer can place and track orders; an admin manages stock. A use case is a goal, not a UI screen or a method name.

## Activity diagram

Shows the flow of work, including decisions.

```mermaid
flowchart TD
    A([Start]) --> B[Receive order]
    B --> C{Payment valid?}
    C -- Yes --> D[Reserve stock]
    C -- No --> E[Return error]
    D --> F([End])
    E --> F
```

**Read it as:** after receiving an order, payment is checked. A valid payment reserves stock; an invalid one returns an error. Both paths end. Keep decision nodes few and move complex rules into a state machine or a note.

## Component diagram

Shows software pieces and their dependencies.

```mermaid
flowchart LR
    subgraph API[Api]
        C[OrderController]
    end
    subgraph App[Application]
        S[OrderService]
        R[IOrderRepository]
    end
    subgraph Infra[Infrastructure]
        DB[SqlOrderRepository]
    end
    C --> S
    S --> R
    R --> DB
```

**Read it as:** the controller calls the application service, which depends on a repository contract, implemented in infrastructure. This diagram should match the actual folder or project structure.

## Package diagram

Shows how code is grouped and how groups depend on each other.

```mermaid
flowchart TD
    subgraph Domain[Domain]
        E[Entities]
        V[Value Objects]
    end
    subgraph Application[Application]
        UC[Use Cases]
    end
    subgraph Infrastructure[Infrastructure]
        P[Persistence]
    end
    UC --> Domain
    P --> UC
```

**Read it as:** use cases depend on domain objects; infrastructure depends on use cases, not the other way around. Dependencies point inward.

## Rules

- Do not draw all four for one problem. Pick the one that answers your question.
- Keep component and package diagrams in sync with the real structure.
- Prefer a short paragraph over a diagram when the relationship is simple.

## Related

- [UML module](../../learning-path/07-uml-and-diagrams/README.md)
- [Other diagrams lesson](../../learning-path/07-uml-and-diagrams/05-other-diagrams/README.md)
- [Repository map](../../docs/overview/repository-map.md)
