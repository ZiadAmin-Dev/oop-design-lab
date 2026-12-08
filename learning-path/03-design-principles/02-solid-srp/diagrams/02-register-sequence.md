# Diagram 02 — Registering a User Across Experts (Sequence)

**Question this diagram answers:** who sends what to whom when one user
registers — and which step's failure stops all later steps?

```mermaid
sequenceDiagram
    autonumber
    actor Visitor
    participant Service as service (RegistrationService)
    participant Validator as validator
    participant Hasher as hasher
    participant Repository as repository
    participant Notifier as notifier

    Visitor->>Service: register(username, email, password)
    Service->>Validator: validate(...)
    alt invalid input
        Validator-->>Service: throws Error
        Service-->>Visitor: error, nobody else is asked
    else valid
        Service->>Hasher: hash(password)
        Hasher-->>Service: password hash
        Service->>Repository: save(new User(...hash))
        Repository-->>Service: saved (or duplicate Error)
        Service->>Notifier: welcome(user)
        Service-->>Visitor: user
    end
```

**Read it as:** one coordinator, four experts, fixed fail-fast order.
Validation policy, hashing algorithm, storage, and announcing each
change in exactly one box; the service's arrows — and its tests with
recording fakes — prove where each responsibility lives.

**Back to the lesson:** [Lesson §3 — the split service](../README.md#3-small-typescript-example).
Notation:
[sequence diagram reference](../../../../reference/uml/sequence-diagrams.md).
