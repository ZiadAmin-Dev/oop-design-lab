# Reference Solutions

## Rule: a solution always exists

**Every exercise in every lesson has a complete reference solution in this
folder, present from the start.** Do not wait for a learner attempt, and do
not assume the learner will write anything first — author the solution
solution-first, prove it with tests, and link it from the exercise.

## Folder structure

Solutions mirror the roadmap so a lesson's exercise is easy to find:

```text
solutions/
  <stage-folder>/            e.g. 00-oop-foundations/
    <lesson-folder>/         e.g. 01-classes-and-objects/
      <exercise-folder>/     e.g. 01-library-book-copy/
        README.md            how to run, requirement mapping, rejected alternatives
        package.json         independent package per solution (pinned lockfile)
        package-lock.json
        tsconfig.json        strict TypeScript
        src/                 implementation
        tests/               Vitest tests proving the acceptance criteria
```

Each solution is an independent lab: its own package, its own
`npm install` / `npm test` / `npm run typecheck`, passing before it is
linked from the exercise. Document alternatives when trade-offs are
meaningful, following the exercise's reflection questions.

## Index

| Stage | Lesson | Exercise | Solution |
|---|---|---|---|
| 0. OOP Foundations | [01 Classes and Objects](../learning-path/00-oop-foundations/01-classes-and-objects/README.md) | [Library Book Copy](../learning-path/00-oop-foundations/01-classes-and-objects/exercises/01-library-book-copy.md) | [Reference solution](./00-oop-foundations/01-classes-and-objects/01-library-book-copy/README.md) |
| 0. OOP Foundations | [02 Encapsulation](../learning-path/00-oop-foundations/02-encapsulation/README.md) | [Flashcard Deck](../learning-path/00-oop-foundations/02-encapsulation/exercises/01-flashcard-deck.md) | [Reference solution](./00-oop-foundations/02-encapsulation/01-flashcard-deck/README.md) |
| 0. OOP Foundations | [03 Abstraction](../learning-path/00-oop-foundations/03-abstraction/README.md) | [Book Index](../learning-path/00-oop-foundations/03-abstraction/exercises/01-book-index.md) | [Reference solution](./00-oop-foundations/03-abstraction/01-book-index/README.md) |
| 0. OOP Foundations | [04 Inheritance](../learning-path/00-oop-foundations/04-inheritance/README.md) | [Appliances](../learning-path/00-oop-foundations/04-inheritance/exercises/01-appliances.md) | [Reference solution](./00-oop-foundations/04-inheritance/01-appliances/README.md) |
| 0. OOP Foundations | [05 Polymorphism](../learning-path/00-oop-foundations/05-polymorphism/README.md) | [Shapes](../learning-path/00-oop-foundations/05-polymorphism/exercises/01-shapes.md) | [Reference solution](./00-oop-foundations/05-polymorphism/01-shapes/README.md) |
| 0. OOP Foundations | [06 Composition](../learning-path/00-oop-foundations/06-composition/README.md) | [Coffee Machine](../learning-path/00-oop-foundations/06-composition/exercises/01-coffee-machine.md) | [Reference solution](./00-oop-foundations/06-composition/01-coffee-machine/README.md) |
| 0. OOP Foundations | [07 Delegation](../learning-path/00-oop-foundations/07-delegation/README.md) | [Cached Fetcher](../learning-path/00-oop-foundations/07-delegation/exercises/01-cached-fetcher.md) | [Reference solution](./00-oop-foundations/07-delegation/01-cached-fetcher/README.md) |
| 1. OO Design Fundamentals | [01 Object-Oriented Thinking](../learning-path/01-object-oriented-design/01-object-oriented-thinking/README.md) | [Bike Rental](../learning-path/01-object-oriented-design/01-object-oriented-thinking/exercises/01-bike-rental.md) | [Reference solution](./01-object-oriented-design/01-object-oriented-thinking/01-bike-rental/README.md) |
| 1. OO Design Fundamentals | [02 Responsibilities and Boundaries](../learning-path/01-object-oriented-design/02-responsibilities-and-boundaries/README.md) | [Warehouse Inventory](../learning-path/01-object-oriented-design/02-responsibilities-and-boundaries/exercises/01-warehouse-inventory.md) | [Reference solution](./01-object-oriented-design/02-responsibilities-and-boundaries/01-warehouse-inventory/README.md) |
| 1. OO Design Fundamentals | [03 Cohesion and Coupling](../learning-path/01-object-oriented-design/03-cohesion-and-coupling/README.md) | [GradeBook](../learning-path/01-object-oriented-design/03-cohesion-and-coupling/exercises/01-grade-book.md) | [Reference solution](./01-object-oriented-design/03-cohesion-and-coupling/01-grade-book/README.md) |
| 1. OO Design Fundamentals | [04 Encapsulation in Design](../learning-path/01-object-oriented-design/04-encapsulation-in-design/README.md) | [Hotel Booking](../learning-path/01-object-oriented-design/04-encapsulation-in-design/exercises/01-hotel-booking.md) | [Reference solution](./01-object-oriented-design/04-encapsulation-in-design/01-hotel-booking/README.md) |
| 1. OO Design Fundamentals | [05 Object Collaboration](../learning-path/01-object-oriented-design/05-object-collaboration/README.md) | [Parcel Fulfilment](../learning-path/01-object-oriented-design/05-object-collaboration/exercises/01-parcel-fulfilment.md) | [Reference solution](./01-object-oriented-design/05-object-collaboration/01-parcel-fulfilment/README.md) |
| 1. OO Design Fundamentals | [06 Design for Change](../learning-path/01-object-oriented-design/06-design-for-change/README.md) | [Checkout Discounts](../learning-path/01-object-oriented-design/06-design-for-change/exercises/01-checkout-discounts.md) | [Reference solution](./01-object-oriented-design/06-design-for-change/01-checkout-discounts/README.md) |
| 2. Relationships & Dependencies | [01 Relationship Types](../learning-path/02-relationships-and-dependencies/01-relationship-types/README.md) | [Football Match](../learning-path/02-relationships-and-dependencies/01-relationship-types/exercises/01-football-match.md) | [Reference solution](./02-relationships-and-dependencies/01-relationship-types/01-football-match/README.md) |
| 2. Relationships & Dependencies | [02 Cardinality and Lifecycle](../learning-path/02-relationships-and-dependencies/02-cardinality-and-lifecycle/README.md) | [Team Assignments](../learning-path/02-relationships-and-dependencies/02-cardinality-and-lifecycle/exercises/01-team-assignments.md) | [Reference solution](./02-relationships-and-dependencies/02-cardinality-and-lifecycle/01-team-assignments/README.md) |
| 2. Relationships & Dependencies | [03 Inheritance Design](../learning-path/02-relationships-and-dependencies/03-inheritance-design/README.md) | [Rental Vehicles](../learning-path/02-relationships-and-dependencies/03-inheritance-design/exercises/01-rental-vehicles.md) | [Reference solution](./02-relationships-and-dependencies/03-inheritance-design/01-rental-vehicles/README.md) |
| 2. Relationships & Dependencies | [04 Dependency Design](../learning-path/02-relationships-and-dependencies/04-dependency-design/README.md) | [Weather Alerts](../learning-path/02-relationships-and-dependencies/04-dependency-design/exercises/01-weather-alerts.md) | [Reference solution](./02-relationships-and-dependencies/04-dependency-design/01-weather-alerts/README.md) |
| 3. Design Principles | [01 GRASP](../learning-path/03-design-principles/01-grasp/README.md) | [Cinema Tickets](../learning-path/03-design-principles/01-grasp/exercises/01-cinema-tickets.md) | [Reference solution](./03-design-principles/01-grasp/01-cinema-tickets/README.md) |
| 3. Design Principles | [02 SRP](../learning-path/03-design-principles/02-solid-srp/README.md) | [Greenhouse Watering](../learning-path/03-design-principles/02-solid-srp/exercises/01-greenhouse-watering.md) | [Reference solution](./03-design-principles/02-solid-srp/01-greenhouse-watering/README.md) |
| 3. Design Principles | [03 OCP](../learning-path/03-design-principles/03-solid-ocp/README.md) | [Report Exporters](../learning-path/03-design-principles/03-solid-ocp/exercises/01-report-exporters.md) | [Reference solution](./03-design-principles/03-solid-ocp/01-report-exporters/README.md) |
| 3. Design Principles | [04 LSP](../learning-path/03-design-principles/04-solid-lsp/README.md) | [Birds](../learning-path/03-design-principles/04-solid-lsp/exercises/01-birds.md) | [Reference solution](./03-design-principles/04-solid-lsp/01-birds/README.md) |
| 3. Design Principles | [05 ISP](../learning-path/03-design-principles/05-solid-isp/README.md) | [Media Players](../learning-path/03-design-principles/05-solid-isp/exercises/01-media-players.md) | [Reference solution](./03-design-principles/05-solid-isp/01-media-players/README.md) |
| 3. Design Principles | [06 DIP](../learning-path/03-design-principles/06-solid-dip/README.md) | [Secure Door](../learning-path/03-design-principles/06-solid-dip/exercises/01-secure-door.md) | [Reference solution](./03-design-principles/06-solid-dip/01-secure-door/README.md) |
| 3. Design Principles | [07 Additional Principles](../learning-path/03-design-principles/07-additional-principles/README.md) | [Workshop Booking](../learning-path/03-design-principles/07-additional-principles/exercises/01-workshop-booking.md) | [Reference solution](./03-design-principles/07-additional-principles/01-workshop-booking/README.md) |
| 4. Dependency Management & DI | [01 Dependency Fundamentals](../learning-path/04-dependency-management-and-di/01-dependency-fundamentals/README.md) | [Flower Deliveries](../learning-path/04-dependency-management-and-di/01-dependency-fundamentals/exercises/01-flower-deliveries.md) | [Reference solution](./04-dependency-management-and-di/01-dependency-fundamentals/01-flower-deliveries/README.md) |
| 4. Dependency Management & DI | [02 Dependency Injection](../learning-path/04-dependency-management-and-di/02-dependency-injection/README.md) | [Tailor Alterations](../learning-path/04-dependency-management-and-di/02-dependency-injection/exercises/01-tailor-alterations.md) | [Reference solution](./04-dependency-management-and-di/02-dependency-injection/01-tailor-alterations/README.md) |

Add a row here whenever a lesson's exercise solution is added.
