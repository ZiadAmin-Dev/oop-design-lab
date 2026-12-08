# Glossary

Short working definitions, not full lessons. Follow a link when you need the design discussion. Add a term only when it appears in more than one lab.

| Term | Working definition | Learn more |
|---|---|---|
| Object | An unit with identity, state, and behavior. | [Classes and objects](../../learning-path/00-oop-foundations/01-classes-and-objects/README.md) |
| Class | The definition used to create objects. | [Classes and objects](../../learning-path/00-oop-foundations/01-classes-and-objects/README.md) |
| Instance | One object created from a class. | [TypeScript quick reference](../../reference/typescript-quick-reference.md) |
| State | The values an object currently holds. | [Encapsulation](../../learning-path/00-oop-foundations/02-encapsulation/README.md) |
| Identity | What makes an object the same object over time, independent of its values. | [DDD building blocks](../../reference/domain-and-ddd/building-blocks.md) |
| Invariant | A rule that must be true for every valid object state. | [SOLID](../../reference/design-principles/solid.md) |
| Encapsulation | Hiding internal state and exposing only meaningful behavior. | [Encapsulation in design](../../learning-path/01-object-oriented-design/04-encapsulation-in-design/README.md) |
| Abstraction | Showing the essential contract while hiding implementation detail. | [Abstraction](../../learning-path/00-oop-foundations/03-abstraction/README.md) |
| Interface | A contract of members that an implementation must provide. | [TypeScript quick reference](../../reference/typescript-quick-reference.md) |
| Inheritance | A subtype relationship where a subclass extends a base class and may override its behavior. | [Inheritance](../../learning-path/00-oop-foundations/04-inheritance/README.md) |
| Abstract class | A base type that may hold shared state and force subclasses to implement members. | [Inheritance](../../learning-path/00-oop-foundations/04-inheritance/README.md) |
| Polymorphism | Using one contract while different implementations supply the behavior. | [Polymorphism](../../learning-path/00-oop-foundations/05-polymorphism/README.md) |
| Composition | Building an object from other objects that collaborate. | [Composition](../../learning-path/00-oop-foundations/06-composition/README.md) |
| Delegation | Forwarding a request to a collaborator that owns the actual behavior, adding guards, sequencing, or result handling. | [Delegation](../../learning-path/00-oop-foundations/07-delegation/README.md) |
| Association | A relationship where one object knows another. | [Class diagram notation](../../reference/uml/class-diagrams.md) |
| Aggregation | A whole/part relationship where the part can live independently. | [Relationship types](../../learning-path/02-relationships-and-dependencies/01-relationship-types/README.md) |
| Composition (UML) | A whole/part relationship where the part is owned by the whole. | [Class diagram notation](../../reference/uml/class-diagrams.md) |
| Dependency | A temporary relationship: one object uses another without holding it. | [Dependency design](../../learning-path/02-relationships-and-dependencies/04-dependency-design/README.md) |
| Coupling | How much one component knows about another component's details. | [Cohesion and coupling](../../learning-path/01-object-oriented-design/03-cohesion-and-coupling/README.md) |
| Cohesion | How strongly the responsibilities inside one class belong together. | [Cohesion and coupling](../../learning-path/01-object-oriented-design/03-cohesion-and-coupling/README.md) |
| SRP | One class should have one reason to change. | [SRP](../../learning-path/03-design-principles/02-solid-srp/README.md) |
| OCP | Extend behavior without editing stable code. | [OCP](../../learning-path/03-design-principles/03-solid-ocp/README.md) |
| LSP | A subtype must work everywhere its base type is expected. | [LSP](../../learning-path/03-design-principles/04-solid-lsp/README.md) |
| ISP | Clients should not depend on methods they do not use. | [ISP](../../learning-path/03-design-principles/05-solid-isp/README.md) |
| DIP | High- and low-level code should depend on abstractions. | [DIP](../../learning-path/03-design-principles/06-solid-dip/README.md) |
| Entity | A domain object with identity and a lifecycle. | [DDD building blocks](../../reference/domain-and-ddd/building-blocks.md) |
| Value Object | A domain object defined only by its values, with value equality. | [DDD building blocks](../../reference/domain-and-ddd/building-blocks.md) |
| Aggregate | A cluster treated as one consistency boundary, entered through a root. | [DDD building blocks](../../reference/domain-and-ddd/building-blocks.md) |
| Bounded Context | A boundary inside which a model and its language apply. | [DDD building blocks](../../reference/domain-and-ddd/building-blocks.md) |
| Ubiquitous Language | The business vocabulary shared by code, documents, and conversation. | [DDD building blocks](../../reference/domain-and-ddd/building-blocks.md) |
| Domain Event | An immutable record that something meaningful has happened. | [DDD building blocks](../../reference/domain-and-ddd/building-blocks.md) |
| Repository | A contract for loading and saving an aggregate, hiding storage details. | [Backend patterns](../../reference/architecture/backend-patterns.md) |
| Composition Root | The single place where an application builds its object graph. | [Backend patterns](../../reference/architecture/backend-patterns.md) |
| Test Double | A stand-in for a dependency used in a test. | [Test doubles](../../reference/testing-and-quality/test-doubles.md) |
| Code Smell | A sign that the design may need a behavior-preserving change. | [Smells and refactorings](../../reference/testing-and-quality/code-smells-and-refactorings.md) |
| Refactoring | Changing structure without changing observable behavior. | [Refactoring techniques](../../learning-path/08-testing-refactoring-and-quality/06-refactoring-techniques/README.md) |
| Idempotency | Repeating an operation gives the same result as doing it once. | [Reliability and async](../../reference/backend-concerns/reliability-and-async.md) |
