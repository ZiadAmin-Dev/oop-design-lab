# Low-Level Design Roadmap â€” TypeScript Edition

This roadmap preserves the scope and sequence of the supplied LLD roadmap. It is a curriculum, not a single application specification.

## How to use this roadmap

Study the stages in order. For each topic, open its module folder, read the lesson, work through a small TypeScript example, add tests, and record the design decision. Do not move on because you finished reading; move on when you can explain, implement, test, and review the trade-offs of the topic.

The table below maps the 12 learning areas to the repository stages and their quick-reference pages. Stage numbers start at 0, so area 1 is stage 0.

| Learning area | Stage | Module | Quick reference |
|---|---|---|---|
| 1. OOP Foundations | 0 | [00-oop-foundations](../../learning-path/00-oop-foundations/README.md) | [TypeScript quick reference](../../reference/typescript-quick-reference.md) |
| 2. Object-Oriented Design Fundamentals | 1 | [01-object-oriented-design](../../learning-path/01-object-oriented-design/README.md) | [GRASP](../../reference/design-principles/grasp.md) |
| 3. Object Relationships & Dependencies | 2 | [02-relationships-and-dependencies](../../learning-path/02-relationships-and-dependencies/README.md) | [Class diagrams](../../reference/uml/class-diagrams.md) |
| 4. Design Principles (GRASP, SOLID, DRY, KISS, YAGNI) | 3 | [03-design-principles](../../learning-path/03-design-principles/README.md) | [SOLID](../../reference/design-principles/solid.md), [Other principles](../../reference/design-principles/other-principles.md) |
| 5. Dependency Management & DI | 4 | [04-dependency-management-and-di](../../learning-path/04-dependency-management-and-di/README.md) | [Layers and dependency rule](../../reference/architecture/layers-and-dependency-rule.md) |
| 6. Design Patterns | 5 | [05-design-patterns](../../learning-path/05-design-patterns/README.md) | [Pattern catalog](../../reference/pattern-catalog/README.md) |
| 7. Domain Modeling & DDD Fundamentals | 6 | [06-domain-modeling-and-ddd](../../learning-path/06-domain-modeling-and-ddd/README.md) | [DDD building blocks](../../reference/domain-and-ddd/building-blocks.md) |
| 8. UML & Software Diagrams | 7 | [07-uml-and-diagrams](../../learning-path/07-uml-and-diagrams/README.md) | [UML reference](../../reference/uml/README.md) |
| 9. Testing, Refactoring & Code Quality | 8 | [08-testing-refactoring-and-quality](../../learning-path/08-testing-refactoring-and-quality/README.md) | [Test doubles](../../reference/testing-and-quality/test-doubles.md) |
| 10. Software Architecture & Design Boundaries | 9 | [09-software-architecture-and-boundaries](../../learning-path/09-software-architecture-and-boundaries/README.md) | [Architectural styles](../../reference/architecture/architectural-styles.md) |
| 11. Backend-Specific Design Concerns | 10 | [10-backend-specific-design](../../learning-path/10-backend-specific-design/README.md) | [Reliability and async](../../reference/backend-concerns/reliability-and-async.md) |
| 12. LLD Practice & Complete Case Studies | 11 | [case-studies](../../case-studies/README.md) | [LLD playbook](../../reference/lld-playbook/README.md) |

Track completion in [progress](../progress/progress.md).

## 0. OOP Foundations & Object-Oriented Thinking
- Classes and Objects: class vs object, state, behavior, identity, lifetime, mutable vs immutable objects, instance vs static members, creation and initialization.
- Encapsulation: data encapsulation, hiding state, behavior vs data exposure, protected state, defensive copies, invariants, compile-time vs run-time privacy.
- Abstraction: public interface vs implementation, hiding mechanism behind contracts, swappable implementations, caller-first contract design, leaky abstractions.
- Inheritance: extends, super(...) constructor chain, protected members, abstract classes, overriding, Is-A discipline, limitations.
- Polymorphism: runtime polymorphism, dynamic dispatch, interfaces vs abstract contracts, subtyping, upcasting, instanceof narrowing vs unsafe casts, substitutability.
- Composition: object composition, Has-A vs Is-A, constructor injection, independent variation, sharing parts, composition vs inheritance.
- Delegation: forwarding messages to collaborators, added value (guards, sequencing, translation, caching), fail-fast, pass-through smells, one-way dependencies.

## 1. Object-Oriented Design Fundamentals
- Object-oriented thinking: procedural vs OOP, identifying objects from requirements, real-world/business concepts, collaborators, behavior-oriented vs data-oriented design.
- Responsibilities: assigning responsibilities, object-level SRP, class boundaries, avoiding God Objects.
- Cohesion and Coupling: high cohesion, tight/loose coupling, dependency cost, change propagation, trade-offs.
- Encapsulation in design: state, business rules, invariants, public mutable state, getters/setters, Tell Don't Ask, information hiding.
- Object collaboration: message passing, interaction, delegation, separation of responsibilities, Law of Demeter, long method chains.
- Design for change: variation points, stable vs variable behavior, extensibility, flexibility vs simplicity, premature abstraction, overengineering.

## 2. Object Relationships & Dependencies
- Relationships: association, dependency, aggregation, composition, inheritance/generalization, interface realization, Association vs Dependency, Aggregation vs Composition, Has-A/Uses-A/Is-A.
- Relationship properties: 1:1, 1:N, M:N, multiplicity/cardinality, unidirectional/bidirectional links, ownership and lifecycle.
- Inheritance design: specialization, behavioral subtyping, Liskov Substitution, hierarchies, fragile base class, deep hierarchies, choosing inheritance vs composition.
- Dependency design: direct/transitive dependencies, direction, dependency graphs, stable/unstable dependencies, coupling, dependency surface.

## 3. Design Principles â€” GRASP & SOLID
- GRASP: Information Expert, Creator, Controller, Low Coupling, High Cohesion, Polymorphism, Pure Fabrication, Indirection, Protected Variations.
- SRP (Single Responsibility): reasons to change, splitting by actor of change, responsibilities vs fragments.
- OCP (Open/Closed): extend without editing stable code, variation points, conditional-logic smells.
- LSP (Liskov Substitution): preconditions, postconditions, invariants and substitutability.
- ISP (Interface Segregation): focused/role-based interfaces, fat-interface smells.
- DIP (Dependency Inversion): high/low-level policy, dependency direction, stable abstractions.
- Other principles: Composition over Inheritance, Program to an Interface, Principle of Least Knowledge, DRY, KISS, YAGNI, Separation of Concerns, Principle of Least Surprise.

## 4. Dependency Management & Dependency Injection
- Dependencies: direct/indirect, graphs, direction, external/infrastructure/business dependencies.
- DI: purpose, constructor/property/method injection, DI vs DIP vs Service Locator, manual DI, containers, Composition Root.
- Interfaces and abstractions: contracts, interface-based design, substitution, dependency boundaries, mockable dependencies.
- Backend examples: database/repository, payment, notification, external API, cache and application-service boundaries.

## 5. Design Patterns
- Creational: Factory Method, Abstract Factory, Builder, Prototype, Singleton (including Global State trade-offs).
- Structural: Adapter, Decorator, Facade, Composite, Proxy, Bridge, Flyweight.
- Behavioral: Strategy, Observer, State, Command, Chain of Responsibility, Template Method, Iterator, Mediator, Visitor.
- First-priority patterns: Strategy, Factory Method, Adapter, Observer, Decorator, State, Command, Chain of Responsibility, Facade, Composite.

## 6. Domain Modeling & DDD Fundamentals
- Requirements: functional/non-functional/business requirements, rules, use cases, actors, main/alternative flows, edge cases, domain vocabulary.
- Domain concepts: Domain Model, Entities and identity/lifecycle, Value Objects and equality, Domain Services, invariants.
- Domain design: rich vs anemic model, behavior in domain objects, domain vs application logic, business rules, state transitions, Domain Events.
- DDD building blocks: Bounded Context, Ubiquitous Language, Aggregate, Aggregate Root, consistency boundaries, Repository, Application Service, Domain Service.

## 7. UML & Design Diagrams
- Foundations: UML building blocks, structural/behavioral diagrams, notation, visibility, multiplicity.
- Class Diagram: classes, attributes, operations, visibility, relationships, multiplicity, abstract classes and interfaces.
- Sequence Diagram: actors/participants, lifelines, messages, sync/async calls, returns, activation, loops, alt/opt/loop fragments.
- State Machine Diagram: states, transitions, events, guards, actions, initial/final states.
- Other diagrams: Use Case, Activity, Component, Package. Prioritize Class â†’ Sequence â†’ State Machine.

## 8. Testing, Refactoring & Code Quality
- Testing: unit, integration, component, object behavior, public interfaces, collaborations, isolation.
- Test doubles: Dummy, Stub, Fake, Mock, Spy; differences and DI relationship.
- Testability: dependency isolation, business logic testing, boundaries, hidden dependencies, test coupling, over-mocking.
- Refactoring: behavior-preserving changes, process, before/after features, small steps.
- Code smells: Long Method, Large Class, God Object, Duplicate Code, Feature Envy, Primitive Obsession, Long Parameter List, Shotgun Surgery, Divergent Change, Message Chains, Inappropriate Intimacy, Speculative Generality.
- Techniques: Extract Method/Class, Move Method/Field, Replace Conditional with Polymorphism, Replace Type Code with Strategy, Introduce Parameter Object, Replace Inheritance with Composition.

## 9. Software Architecture & Design Boundaries
- Application structure: Separation of Concerns, Layered Architecture, Presentation/Application/Domain/Infrastructure layers, responsibilities and dependency rules.
- Backend patterns: Controller, Service Layer, Repository, Unit of Work, Data Mapper, Active Record, DTO, data boundaries, DI Container, Composition Root.
- Styles: Layered, Hexagonal, Ports and Adapters, Clean, Onion, dependency rule, inbound/outbound ports, infrastructure adapters.
- Modular design: boundaries, cohesion/coupling across modules, public API vs internals, circular dependencies, shared modules vs duplication.

## 10. Backend-Specific Design Concerns
- Errors: domain/application/infrastructure errors, propagation, translation, avoiding infrastructure leakage.
- Async design: async operations, Promise/Task-based contracts, async interactions, events, workflow failures, resource lifecycle.
- Persistence boundaries: domain vs persistence model, repository contracts, mapping, transaction boundaries, Unit of Work, persistence independence.
- Reliability: idempotency, retries, timeout, circuit breaker, failure isolation, race conditions, concurrent state updates.

## 11. Low-Level Design Practice & Case Studies
Use the full design cycle: understand requirements, clarify ambiguity, identify use cases, domain objects and responsibilities, relationships, interfaces/contracts, interactions, diagrams, edge cases, trade-offs, implementation/testing, and refactoring after change requests.

Case studies in increasing complexity:
1. Notification System
2. Parking Lot
3. Vending Machine
4. Library Management System
5. Payment Processing System
6. Elevator System
7. Food Ordering System
8. Booking / Reservation System
9. Splitwise / Expense Sharing

## Completion standard
A topic is complete only when you can explain the motivation, demonstrate it in TypeScript, discuss when not to use it, test the behavior, and review the trade-offs. Reading alone is not completion.
